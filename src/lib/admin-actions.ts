"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { uploadResourceImageFromFormData } from "@/lib/resource-image";
import type { ActionState } from "@/lib/actions";

// Admin resources are always against the shared curriculum library, not a
// specific parent — the inverse ownership model from curriculum-actions.ts's
// requireOwnedChild (parent-owned) and worksheet-actions.ts's
// requireOwningChildSession (child-owned).
async function requireAdminSession() {
  return getAdminSession();
}

// Same validation as addResource in curriculum-actions.ts, but always
// creates with addedByParentId: null (admin-curated) instead of the acting
// parent's id. Admin resources only ever target a CurriculumExpectation —
// CustomSubject resources stay parent-owned by design, no admin equivalent.
export async function addAdminResource(
  curriculumExpectationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdminSession();
  if (!session) return { error: "Admin sign-in required." };

  const expectation = await prisma.curriculumExpectation.findUnique({
    where: { id: curriculumExpectationId },
  });
  if (!expectation) return { error: "Not found." };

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
    const result = await uploadResourceImageFromFormData(formData, curriculumExpectationId);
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
      curriculumExpectationId,
      addedByParentId: null,
    },
  });

  revalidatePath("/admin/resources/[subject]", "page");
  return undefined;
}

// Only removes admin-curated resources (addedByParentId null) — an admin
// can't delete another parent's own additions through this action.
export async function removeAdminResource(id: string) {
  const session = await requireAdminSession();
  if (!session) return;

  const resource = await prisma.resource.findUnique({ where: { id } });
  if (!resource || resource.addedByParentId !== null) return;

  await prisma.resource.delete({ where: { id } });
  revalidatePath("/admin/resources/[subject]", "page");
}

export async function setParentStatus(parentId: string, status: "ACTIVE" | "DISABLED") {
  const session = await requireAdminSession();
  if (!session) return;

  await prisma.parent.update({ where: { id: parentId }, data: { status } });
  revalidatePath("/admin/accounts");
}
