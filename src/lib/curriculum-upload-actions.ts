"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { uploadCurriculumFile } from "@/lib/spaces";
import { parseCurriculumPdf } from "@/lib/curriculum-parser";
import type { ActionState } from "@/lib/actions";

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Parent-uploaded curricula join the same shared library as the built-in
// Ontario seed (CurriculumExpectation.uploadedByParentId set, sourceLabel
// tagging where it came from) — see docs/DESIGN_SYSTEM.md... actually see
// BUILD_PLAN.md "Curriculum" section. Not scoped to that parent's children;
// any family could in principle see it, same trust model as the base seed.
//
// Runs synchronously: Spaces upload, then a single Claude call, then DB
// writes, all in one request. There's no background job queue in this app
// yet, so a large/slow document blocks the request until it finishes — fine
// for this phase's scope (see CLAUDE.md), revisit if that becomes a problem.
export async function uploadCurriculumDocument(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getSession();
  if (!session || session.childId) return { error: "Parent sign-in required." };

  const file = formData.get("file");
  const sourceLabel = String(formData.get("sourceLabel") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) return { error: "Choose a PDF file." };
  if (file.type !== "application/pdf") {
    return { error: "Only PDF files are supported right now." };
  }
  if (!sourceLabel) {
    return { error: 'Give this curriculum a name (e.g. "French Immersion Grade 4").' };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const key = `curriculum-uploads/${session.parentId}/${randomUUID()}-${file.name}`;

  let fileUrl: string;
  try {
    fileUrl = await uploadCurriculumFile(buffer, key, "application/pdf");
  } catch (error) {
    console.error("Curriculum upload to Spaces failed:", error);
    return { error: "Couldn't upload the file. Try again in a moment." };
  }

  const upload = await prisma.curriculumUpload.create({
    data: {
      parentId: session.parentId,
      fileName: file.name,
      fileUrl,
      sourceLabel,
      status: "PROCESSING",
    },
  });

  try {
    const existingSubjects = await prisma.subject.findMany({ select: { name: true, slug: true } });
    const parsed = await parseCurriculumPdf(buffer.toString("base64"), existingSubjects);
    if (parsed.length === 0) throw new Error("No expectations found in this document.");

    let created = 0;
    let skipped = 0;

    for (const item of parsed) {
      // Prefer an exact slug match (Claude was given the live list of
      // existing slugs) so the same real-world subject reuses its existing
      // row instead of drifting into a near-duplicate by name. Falls back to
      // name-based upsert only when Claude didn't recognize an existing
      // match — i.e. a genuinely new subject.
      const existingSubjectMatch = item.subjectSlug
        ? await prisma.subject.findUnique({ where: { slug: item.subjectSlug } })
        : null;
      const subject =
        existingSubjectMatch ??
        (await prisma.subject.upsert({
          where: { name: item.subjectName },
          update: {},
          create: { name: item.subjectName, slug: slugify(item.subjectName) },
        }));

      const existing = await prisma.curriculumExpectation.findUnique({
        where: {
          subjectId_grade_code: { subjectId: subject.id, grade: item.grade, code: item.code },
        },
      });

      if (existing) {
        skipped++;
        continue;
      }

      await prisma.curriculumExpectation.create({
        data: {
          subjectId: subject.id,
          grade: item.grade,
          strand: item.strand,
          code: item.code,
          description: item.description,
          uploadedByParentId: session.parentId,
          sourceLabel,
        },
      });
      created++;
    }

    await prisma.curriculumUpload.update({
      where: { id: upload.id },
      data: {
        status: "COMPLETE",
        expectationsCreated: created,
        // errorMessage doubles as an informational note here even on
        // success — no separate field for "partial success" yet.
        errorMessage:
          skipped > 0
            ? `${skipped} expectation(s) skipped — a matching subject/grade/code already existed.`
            : null,
      },
    });
  } catch (error) {
    console.error("Curriculum parse failed:", error);
    await prisma.curriculumUpload.update({
      where: { id: upload.id },
      data: {
        status: "FAILED",
        errorMessage: error instanceof Error ? error.message : "Unknown error while parsing.",
      },
    });
  }

  revalidatePath("/curriculum/uploads");
  return undefined;
}
