"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  attachChildToSession,
  createAdminSession,
  createParentSession,
  destroyAdminSession,
  destroySession,
  getSession,
  hashPassword,
  hashPin,
  verifyPassword,
  verifyPin,
} from "@/lib/auth";
import { clearLoginAttempts, countLoginAttempt } from "@/lib/login-limit";

export type ActionState = { error?: string } | undefined;

export async function signUpParent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Email and password are required." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const existing = await prisma.parent.findUnique({ where: { email } });
  if (existing) return { error: "An account with that email already exists." };

  const parent = await prisma.parent.create({
    data: { email, passwordHash: await hashPassword(password) },
  });

  await createParentSession(parent.id);
  redirect("/home");
}

export async function loginParent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const locked = await countLoginAttempt("parent", email);
  if (locked) return { error: locked };

  const parent = await prisma.parent.findUnique({ where: { email } });
  if (!parent || !(await verifyPassword(password, parent.passwordHash))) {
    return { error: "Invalid email or password." };
  }
  await clearLoginAttempts("parent", email);
  if (parent.status === "DISABLED") {
    return { error: "This account has been suspended." };
  }

  await createParentSession(parent.id);
  redirect("/home");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function loginAdmin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const locked = await countLoginAttempt("admin", email);
  if (locked) return { error: locked };

  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    return { error: "Invalid email or password." };
  }
  await clearLoginAttempts("admin", email);

  await createAdminSession(admin.id);
  redirect("/admin");
}

export async function logoutAdminAction() {
  await destroyAdminSession();
  redirect("/admin/login");
}

export async function addChildAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session || session.childId) return { error: "Parent sign-in required." };

  const name = String(formData.get("name") ?? "").trim();
  const grade = Number(formData.get("grade"));
  const pin = String(formData.get("pin") ?? "");

  if (!name) return { error: "Name is required." };
  if (!Number.isInteger(grade) || grade < 1 || grade > 12) {
    return { error: "Grade must be between 1 and 12." };
  }
  if (!/^\d{4,6}$/.test(pin)) return { error: "PIN must be 4-6 digits." };

  await prisma.child.create({
    data: {
      parentId: session.parentId,
      name,
      grade,
      pinHash: await hashPin(pin),
    },
  });

  revalidatePath("/home");
  redirect("/home");
}

export async function loginChildAction(
  childId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const pin = String(formData.get("pin") ?? "");
  const session = await getSession();
  if (!session) return { error: "Session expired. Please sign in again." };

  const child = await prisma.child.findUnique({ where: { id: childId } });
  if (!child || child.parentId !== session.parentId) {
    return { error: "Profile not found." };
  }
  const locked = await countLoginAttempt("pin", child.id);
  if (locked) return { error: locked };
  if (!(await verifyPin(pin, child.pinHash))) {
    return { error: "Incorrect PIN." };
  }
  await clearLoginAttempts("pin", child.id);

  await attachChildToSession(session.token, child.id);
  redirect("/kid");
}

export async function updateRequireLoginBeforePicker(formData: FormData) {
  const session = await getSession();
  if (!session || session.childId) return;

  await prisma.parent.update({
    where: { id: session.parentId },
    data: { requireLoginBeforePicker: formData.get("requireLogin") === "on" },
  });

  revalidatePath("/settings");
}
