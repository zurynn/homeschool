"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateWorksheet, type GeneratedQuestion } from "@/lib/worksheet-generator";
import { gradeObjective, gradeFreeResponses } from "@/lib/worksheet-grader";
import type { ActionState } from "@/lib/actions";

// Worksheets are child-owned, not parent-owned — the inverse of
// requireOwnedChild in curriculum-actions.ts (which requires !session.childId).
async function requireOwningChildSession() {
  const session = await getSession();
  if (!session || !session.childId || !session.child) return null;
  return { childId: session.childId, grade: session.child.grade };
}

async function loadExpectationContext(childId: string, expectationId: string) {
  const [expectation, replaceOverride] = await Promise.all([
    prisma.curriculumExpectation.findUnique({
      where: { id: expectationId },
      include: { subject: true },
    }),
    prisma.childCurriculumOverride.findFirst({
      where: { childId, baseExpectationId: expectationId, type: "REPLACE" },
    }),
  ]);
  if (!expectation) return null;
  return {
    text: replaceOverride?.text ?? expectation.description,
    subjectSlug: expectation.subject.slug,
  };
}

// Generation calls Claude and can fail (rate limit, outage, billing) same as
// any other Claude-calling code in this app (see curriculum-upload-actions.ts).
// Unlike that flow there's no row to mark FAILED here — nothing was created
// yet — so on failure this redirects back to the topic detail page (where
// the Start/Continue/Review button lives) with a query flag instead of
// throwing an unhandled error into the request.
async function createWorksheet(
  childId: string,
  grade: number,
  expectationId: string,
  subjectSlug: string,
  text: string,
) {
  try {
    const generated = await generateWorksheet(text, grade, 2);
    return await prisma.worksheet.create({
      data: {
        childId,
        curriculumExpectationId: expectationId,
        explanation: generated.explanation,
        questions: generated.questions,
        totalQuestions: generated.questions.length,
      },
    });
  } catch (error) {
    console.error("Worksheet generation failed:", error);
    redirect(`/kid/${subjectSlug}/${expectationId}?worksheetError=1`);
  }
}

// If a READY (unsubmitted) worksheet already exists for this expectation,
// resume it — otherwise generate a fresh one. Always redirects.
export async function startWorksheet(expectationId: string) {
  const owned = await requireOwningChildSession();
  if (!owned) redirect("/login");

  const existing = await prisma.worksheet.findFirst({
    where: { childId: owned.childId, curriculumExpectationId: expectationId, status: "READY" },
    orderBy: { createdAt: "desc" },
  });
  if (existing) redirect(`/worksheets/${existing.id}`);

  const context = await loadExpectationContext(owned.childId, expectationId);
  if (!context) redirect("/kid");

  const worksheet = await createWorksheet(
    owned.childId,
    owned.grade,
    expectationId,
    context.subjectSlug,
    context.text,
  );
  redirect(`/worksheets/${worksheet.id}`);
}

// Always generates a fresh worksheet, ignoring any existing READY one —
// matches the "generated fresh — never the same worksheet twice" product copy.
export async function retryWorksheet(expectationId: string) {
  const owned = await requireOwningChildSession();
  if (!owned) redirect("/login");

  const context = await loadExpectationContext(owned.childId, expectationId);
  if (!context) redirect("/kid");

  const worksheet = await createWorksheet(
    owned.childId,
    owned.grade,
    expectationId,
    context.subjectSlug,
    context.text,
  );
  redirect(`/worksheets/${worksheet.id}`);
}

export async function submitWorksheet(
  worksheetId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const owned = await requireOwningChildSession();
  if (!owned) return { error: "Session expired. Please sign in again." };

  const worksheet = await prisma.worksheet.findUnique({
    where: { id: worksheetId },
    include: { curriculumExpectation: { include: { subject: true } } },
  });
  if (!worksheet || worksheet.childId !== owned.childId) return { error: "Worksheet not found." };
  if (worksheet.status !== "READY") return { error: "This worksheet was already submitted." };

  const questions = worksheet.questions as unknown as GeneratedQuestion[];
  const answers: Record<string, string> = {};
  for (const q of questions) {
    answers[q.id] = String(formData.get(q.id) ?? "").trim();
  }

  const results: Record<string, { correct: boolean; feedback?: string }> = {};
  const freeResponseItems: { id: string; prompt: string; rubric: string; answer: string }[] = [];

  for (const q of questions) {
    if (q.type === "FREE_RESPONSE") {
      freeResponseItems.push({ id: q.id, prompt: q.prompt, rubric: q.rubric, answer: answers[q.id] });
    } else {
      results[q.id] = { correct: gradeObjective(q, answers[q.id]) };
    }
  }

  // Free-response grading calls Claude and can fail — don't mark the
  // worksheet SUBMITTED if it does, so the child can just try submitting
  // again rather than being stuck with an ungraded, un-retriable worksheet.
  try {
    if (freeResponseItems.length > 0) {
      const grades = await gradeFreeResponses(freeResponseItems);
      for (const grade of grades) {
        results[grade.id] = { correct: grade.correct, feedback: grade.feedback };
      }
    }
  } catch (error) {
    console.error("Worksheet grading failed:", error);
    return { error: "Couldn't grade your answers right now. Please try submitting again in a moment." };
  }

  const score = Object.values(results).filter((r) => r.correct).length;

  await prisma.worksheet.update({
    where: { id: worksheetId },
    data: { answers, results, score, status: "SUBMITTED", submittedAt: new Date() },
  });

  revalidatePath(`/kid/${worksheet.curriculumExpectation.subject.slug}`);
  revalidatePath(
    `/kid/${worksheet.curriculumExpectation.subject.slug}/${worksheet.curriculumExpectationId}`,
  );
  revalidatePath(`/worksheets/${worksheetId}`);
  return undefined;
}
