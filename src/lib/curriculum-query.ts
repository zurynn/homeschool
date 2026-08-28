import "server-only";
import { prisma } from "@/lib/prisma";

export type EffectiveExpectation = {
  expectation: {
    id: string;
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
