"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateWorkedExample } from "@/lib/worked-example-generator";

// Any authenticated session (parent or child) can trigger this — it's
// shared library content, not personalized, so there's no ownership check
// beyond "signed in." Idempotent: won't regenerate if a canonical example
// already exists — mirrors startWorksheet's "resume existing" check, just
// for content that's shared across every family instead of per-child.
export async function generateCanonicalWorkedExample(expectationId: string) {
  const session = await getSession();
  if (!session) return;

  const existing = await prisma.workedExample.findFirst({
    where: { curriculumExpectationId: expectationId, addedByParentId: null },
  });
  if (existing) return;

  const expectation = await prisma.curriculumExpectation.findUnique({
    where: { id: expectationId },
    include: { subject: true },
  });
  if (!expectation) return;

  // Uses the base expectation text, not any one child's REPLACE override —
  // this example is shared across every family, so it shouldn't be driven
  // by one child's personalization of the wording.
  try {
    const generated = await generateWorkedExample(expectation.description, expectation.grade);
    await prisma.workedExample.create({
      data: {
        curriculumExpectationId: expectationId,
        question: generated.question,
        solution: generated.solution,
        addedByParentId: null,
      },
    });
  } catch (error) {
    console.error("Worked example generation failed:", error);
    // No error surface here on purpose — the page just still shows the
    // "Generate example" button on next render, same as before the click.
  }

  revalidatePath(`/kid/${expectation.subject.slug}/${expectationId}`);
}
