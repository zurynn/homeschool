"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashPassword, newToken } from "@/lib/auth";
import { clearLoginAttempts } from "@/lib/login-limit";
import { sendPasswordResetEmail } from "@/lib/mailer";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

async function currentOrigin() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("host") ?? "localhost:3000";
  return `${proto}://${host}`;
}

async function createPasswordResetToken(owner: { parentId: string } | { adminId: string }) {
  return prisma.passwordResetToken.create({
    data: {
      token: newToken(),
      ...owner,
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    },
  });
}

/**
 * Validates and marks a token used. Returns the owning identity so the
 * caller knows which model's passwordHash to update, or null if the token
 * is missing, expired, or already spent.
 */
async function consumePasswordResetToken(
  token: string,
): Promise<{ parentId: string } | { adminId: string } | null> {
  const row = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!row || row.usedAt || row.expiresAt < new Date()) return null;

  await prisma.passwordResetToken.update({
    where: { id: row.id },
    data: { usedAt: new Date() },
  });

  if (row.parentId) return { parentId: row.parentId };
  if (row.adminId) return { adminId: row.adminId };
  return null;
}

export type ResetRequestState = { error?: string; success?: boolean } | undefined;
export type ResetPasswordState = { error?: string } | undefined;

// Deliberately always resolves to the same generic success message whether
// or not the email matched an account — a different response would let a
// caller enumerate which emails have accounts.
export async function requestParentPasswordReset(
  _prev: ResetRequestState,
  formData: FormData,
): Promise<ResetRequestState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return { error: "Email is required." };

  const parent = await prisma.parent.findUnique({ where: { email } });
  if (parent) {
    const resetToken = await createPasswordResetToken({ parentId: parent.id });
    const resetUrl = `${await currentOrigin()}/reset-password?token=${resetToken.token}`;
    // A delivery failure (misconfigured RESEND_API_KEY, provider outage)
    // shouldn't crash this request or leak whether the email matched an
    // account — same "don't throw into the page" convention as
    // worksheet-actions.ts's generation/grading calls.
    try {
      await sendPasswordResetEmail(parent.email, resetUrl);
    } catch (err) {
      console.error("Failed to send password reset email", err);
    }
  }

  return { success: true };
}

export async function requestAdminPasswordReset(
  _prev: ResetRequestState,
  formData: FormData,
): Promise<ResetRequestState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return { error: "Email is required." };

  const admin = await prisma.admin.findUnique({ where: { email } });
  if (admin) {
    const resetToken = await createPasswordResetToken({ adminId: admin.id });
    const resetUrl = `${await currentOrigin()}/admin/reset-password?token=${resetToken.token}`;
    try {
      await sendPasswordResetEmail(admin.email, resetUrl);
    } catch (err) {
      console.error("Failed to send password reset email", err);
    }
  }

  return { success: true };
}

function readNewPassword(formData: FormData): { password: string } | { error: string } {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!token) return { error: "Missing or invalid reset link." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirmPassword) return { error: "Passwords don't match." };
  return { password };
}

// Resetting a password also signs out every existing session, so anyone who
// was already in the account loses access, and lifts any login lock.
export async function resetParentPassword(
  _prev: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const token = String(formData.get("token") ?? "");
  const parsed = readNewPassword(formData);
  if ("error" in parsed) return parsed;

  const owner = await consumePasswordResetToken(token);
  if (!owner || !("parentId" in owner)) {
    return { error: "This reset link is invalid or has expired." };
  }

  const passwordHash = await hashPassword(parsed.password);
  const [parent] = await prisma.$transaction([
    prisma.parent.update({ where: { id: owner.parentId }, data: { passwordHash } }),
    prisma.session.deleteMany({ where: { parentId: owner.parentId } }),
  ]);
  await clearLoginAttempts("parent", parent.email);

  redirect("/login?reset=1");
}

export async function resetAdminPassword(
  _prev: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const token = String(formData.get("token") ?? "");
  const parsed = readNewPassword(formData);
  if ("error" in parsed) return parsed;

  const owner = await consumePasswordResetToken(token);
  if (!owner || !("adminId" in owner)) {
    return { error: "This reset link is invalid or has expired." };
  }

  const passwordHash = await hashPassword(parsed.password);
  const [admin] = await prisma.$transaction([
    prisma.admin.update({ where: { id: owner.adminId }, data: { passwordHash } }),
    prisma.adminSession.deleteMany({ where: { adminId: owner.adminId } }),
  ]);
  await clearLoginAttempts("admin", admin.email);

  redirect("/admin/login?reset=1");
}
