import "server-only";
import { prisma } from "@/lib/prisma";

export type EffectiveExpectation = {
  expectation: {
    id: string;
    subjectId: string;
    strand: string;
    code: string;
    description: string;
    resources: {
      id: string;
      type: "VIDEO" | "LESSON_PLAN" | "IMAGE";
      title: string;
      description: string | null;
      url: string | null;
      body: string | null;
      addedByParentId: string | null;
    }[];
  };
  effectiveText: string;
  skipped: boolean;
  replacementId: string | null;
};

// Resolves a child's actual working curriculum for one subject: base
// CurriculumExpectation rows for their grade, with SKIP/REPLACE overrides
// applied. Never mutates CurriculumExpectation — see its doc comment in
// prisma/schema.prisma. Returns skipped items too (with `skipped: true`)
// rather than filtering them out here, since the parent management view
// still needs to render them (struck through); the child-facing view
// filters them out itself.
export async function getEffectiveExpectations(
  childId: string,
  subjectId: string,
  grade: number,
): Promise<EffectiveExpectation[]> {
  const [expectations, overrides] = await Promise.all([
    prisma.curriculumExpectation.findMany({
      where: { subjectId, grade },
      orderBy: [{ strand: "asc" }, { code: "asc" }],
      include: { resources: true },
    }),
    prisma.childCurriculumOverride.findMany({ where: { childId } }),
  ]);

  const skippedIds = new Set(
    overrides.filter((o) => o.type === "SKIP").map((o) => o.baseExpectationId),
  );
  const replacements = new Map(
    overrides
      .filter((o) => o.type === "REPLACE")
      .map((o) => [o.baseExpectationId, { id: o.id, text: o.text ?? "" }]),
  );

  return expectations.map((expectation) => {
    const replacement = replacements.get(expectation.id);
    return {
      expectation,
      effectiveText: replacement?.text ?? expectation.description,
      skipped: skippedIds.has(expectation.id),
      replacementId: replacement?.id ?? null,
    };
  });
}

// Single-topic sibling of getEffectiveExpectations above — for the topic
// detail page, which needs one expectation, not a whole subject's list.
// Same override-resolution logic, just scoped to one row instead of
// fetching every topic in the subject to find it.
export async function getEffectiveExpectation(
  childId: string,
  expectationId: string,
): Promise<EffectiveExpectation | null> {
  const [expectation, replaceOverride, skipOverride] = await Promise.all([
    prisma.curriculumExpectation.findUnique({
      where: { id: expectationId },
      include: { resources: true },
    }),
    prisma.childCurriculumOverride.findFirst({
      where: { childId, baseExpectationId: expectationId, type: "REPLACE" },
    }),
    prisma.childCurriculumOverride.findFirst({
      where: { childId, baseExpectationId: expectationId, type: "SKIP" },
    }),
  ]);
  if (!expectation) return null;

  return {
    expectation,
    effectiveText: replaceOverride?.text ?? expectation.description,
    skipped: !!skipOverride,
    replacementId: replaceOverride?.id ?? null,
  };
}
