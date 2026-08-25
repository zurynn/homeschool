"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { ActionState } from "@/lib/actions";

async function requireOwnedChild(childId: string) {
  const session = await getSession();
  if (!session || session.childId) return null;

  const child = await prisma.child.findUnique({ where: { id: childId } });
  if (!child || child.parentId !== session.parentId) return null;

  return { session, child };
}

// Flips a SKIP override for a base expectation on/off for one child. Base
// CurriculumExpectation rows are never touched — see docs on
// ChildCurriculumOverride in prisma/schema.prisma.
export async function toggleSkipExpectation(childId: string, expectationId: string) {
  const owned = await requireOwnedChild(childId);
  if (!owned) return;

  const existing = await prisma.childCurriculumOverride.findFirst({
    where: { childId, baseExpectationId: expectationId, type: "SKIP" },
  });

  if (existing) {
    await prisma.childCurriculumOverride.delete({ where: { id: existing.id } });
  } else {
    await prisma.childCurriculumOverride.create({
      data: { childId, baseExpectationId: expectationId, type: "SKIP" },
    });
  }

  revalidatePath(`/children/${childId}/curriculum`);
}

export async function addCustomExpectation(
  childId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const owned = await requireOwnedChild(childId);
  if (!owned) return { error: "Profile not found." };

  const subjectId = String(formData.get("subjectId") ?? "");
  const text = String(formData.get("text") ?? "").trim();

  if (!subjectId) return { error: "Choose a subject." };
  if (!text) return { error: "Description is required." };

  await prisma.childCurriculumOverride.create({
    data: {
      childId,
      type: "ADD",
      subjectId,
      grade: owned.child.grade,
      text,
    },
  });

  revalidatePath(`/children/${childId}/curriculum`);
  return undefined;
}

// Removes an ADD or REPLACE override entirely (undoes a custom edit, back to
// the base expectation for REPLACE, or removes the item for ADD). SKIP uses
// toggleSkipExpectation instead, not this.
export async function removeOverride(overrideId: string) {
  const session = await getSession();
  if (!session || session.childId) return;

  const override = await prisma.childCurriculumOverride.findUnique({
    where: { id: overrideId },
    include: { child: true },
  });
  if (!override || override.child.parentId !== session.parentId) return;

  await prisma.childCurriculumOverride.delete({ where: { id: overrideId } });
  revalidatePath(`/children/${override.childId}/curriculum`);
}

export async function addCustomSubject(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getSession();
  if (!session || session.childId) return { error: "Parent sign-in required." };

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const childIds = formData.getAll("childIds").map(String);

  if (!name) return { error: "Name is required." };

  if (childIds.length > 0) {
    const count = await prisma.child.count({
      where: { id: { in: childIds }, parentId: session.parentId },
    });
    if (count !== childIds.length) return { error: "Invalid child selection." };
  }

  await prisma.customSubject.create({
    data: {
      parentId: session.parentId,
      name,
      description: description || null,
      children: childIds.length > 0 ? { connect: childIds.map((id) => ({ id })) } : undefined,
    },
  });

  revalidatePath("/subjects");
  redirect("/subjects");
}

export async function deleteCustomSubject(id: string) {
  const session = await getSession();
  if (!session || session.childId) return;

  const subject = await prisma.customSubject.findUnique({ where: { id } });
  if (!subject || subject.parentId !== session.parentId) return;

  await prisma.customSubject.delete({ where: { id } });
  revalidatePath("/subjects");
}
