"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { uploadResourceImageFromFormData } from "@/lib/resource-image";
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

  revalidatePath("/children/[id]/curriculum", "layout");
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

  revalidatePath("/children/[id]/curriculum", "layout");
  return undefined;
}

// Creates or updates a REPLACE override for a base expectation — the child's
// own version of that expectation's text. Independent of SKIP; a skipped
// expectation can still carry a replacement, it's just hidden meanwhile.
export async function replaceExpectation(
  childId: string,
  expectationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const owned = await requireOwnedChild(childId);
  if (!owned) return { error: "Profile not found." };

  const text = String(formData.get("text") ?? "").trim();
  if (!text) return { error: "Description is required." };

  const existing = await prisma.childCurriculumOverride.findFirst({
    where: { childId, baseExpectationId: expectationId, type: "REPLACE" },
  });

  if (existing) {
    await prisma.childCurriculumOverride.update({ where: { id: existing.id }, data: { text } });
  } else {
    await prisma.childCurriculumOverride.create({
      data: { childId, baseExpectationId: expectationId, type: "REPLACE", text },
    });
  }

  revalidatePath("/children/[id]/curriculum", "layout");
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
  revalidatePath("/children/[id]/curriculum", "layout");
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

type ResourceTarget = { curriculumExpectationId?: string; customSubjectId?: string };

// A parent's own video link or lesson-plan note attached to a shared
// CurriculumExpectation or one of their CustomSubject rows. Coexists with
// admin-curated resources (addedByParentId null) — never replaces them.
export async function addResource(
  target: ResourceTarget,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getSession();
  if (!session || session.childId) return { error: "Parent sign-in required." };

  let ownerId: string;
  if (target.customSubjectId) {
    const subject = await prisma.customSubject.findUnique({
      where: { id: target.customSubjectId },
    });
    if (!subject || subject.parentId !== session.parentId) return { error: "Not found." };
    ownerId = target.customSubjectId;
  } else if (target.curriculumExpectationId) {
    const exp = await prisma.curriculumExpectation.findUnique({
      where: { id: target.curriculumExpectationId },
    });
    if (!exp) return { error: "Not found." };
    ownerId = target.curriculumExpectationId;
  } else {
    return { error: "Nothing to attach this to." };
  }

  const typeRaw = formData.get("type");
  const type = typeRaw === "LESSON_PLAN" ? "LESSON_PLAN" : typeRaw === "IMAGE" ? "IMAGE" : "VIDEO";
  const title = String(formData.get("title") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const caption = String(formData.get("description") ?? "").trim();

  if (!title) return { error: "Title is required." };
  if (type === "VIDEO" && !url) return { error: "Video URL is required." };
  if (type === "LESSON_PLAN" && !body) return { error: "Lesson plan text is required." };

  let imageUrl: string | null = null;
  if (type === "IMAGE") {
    const result = await uploadResourceImageFromFormData(formData, ownerId);
    if ("error" in result) return { error: result.error };
    imageUrl = result.url;
  }

  await prisma.resource.create({
    data: {
      type,
      title,
      url: type === "VIDEO" ? url : type === "IMAGE" ? imageUrl : null,
      body: type === "LESSON_PLAN" ? body : null,
      description: type === "IMAGE" ? caption || null : null,
      curriculumExpectationId: target.curriculumExpectationId ?? null,
      customSubjectId: target.customSubjectId ?? null,
      addedByParentId: session.parentId,
    },
  });

  if (target.customSubjectId) {
    revalidatePath("/subjects");
  } else {
    // Expectations are shared across the family's children, not tied to one
    // — revalidate every child's curriculum layout (covers the dashboard
    // and every subject subpage beneath it) rather than a single path.
    revalidatePath("/children/[id]/curriculum", "layout");
  }
  return undefined;
}

// Only the parent who added a resource can remove it — admin-curated ones
// (addedByParentId null) can never match a real session.parentId here.
export async function removeResource(id: string) {
  const session = await getSession();
  if (!session || session.childId) return;

  const resource = await prisma.resource.findUnique({ where: { id } });
  if (!resource || resource.addedByParentId !== session.parentId) return;

  await prisma.resource.delete({ where: { id } });

  if (resource.customSubjectId) {
    revalidatePath("/subjects");
  } else {
    revalidatePath("/children/[id]/curriculum", "layout");
  }
}

// A parent's own contribution alongside the Claude-generated canonical
// worked example (addedByParentId null) — coexists, doesn't replace it,
// same pattern as addResource above.
export async function addWorkedExample(
  expectationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getSession();
  if (!session || session.childId) return { error: "Parent sign-in required." };

  const expectation = await prisma.curriculumExpectation.findUnique({
    where: { id: expectationId },
    include: { subject: true },
  });
  if (!expectation) return { error: "Not found." };

  const question = String(formData.get("question") ?? "").trim();
  const solution = String(formData.get("solution") ?? "").trim();
  if (!question) return { error: "Question is required." };
  if (!solution) return { error: "Solution is required." };

  await prisma.workedExample.create({
    data: {
      curriculumExpectationId: expectationId,
      question,
      solution,
      addedByParentId: session.parentId,
    },
  });

  revalidatePath("/children/[id]/curriculum", "layout");
  revalidatePath(`/kid/${expectation.subject.slug}/${expectationId}`);
  return undefined;
}

// Only the parent who added a worked example can remove it — the
// Claude-generated canonical one (addedByParentId null) can never match a
// real session.parentId, same guarantee as removeResource above.
export async function removeWorkedExample(id: string) {
  const session = await getSession();
  if (!session || session.childId) return;

  const example = await prisma.workedExample.findUnique({
    where: { id },
    include: { curriculumExpectation: { include: { subject: true } } },
  });
  if (!example || example.addedByParentId !== session.parentId) return;

  await prisma.workedExample.delete({ where: { id } });

  revalidatePath("/children/[id]/curriculum", "layout");
  revalidatePath(`/kid/${example.curriculumExpectation.subject.slug}/${example.curriculumExpectationId}`);
}
