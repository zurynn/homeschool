import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

// The 7 Ontario subject areas (matches the landing page's curriculum chips).
// Only Mathematics and Language have seeded expectations so far — the rest
// exist as subjects so the custom-upload flow and future seeding can attach
// expectations to them without a schema change.
const subjects = [
  { name: "Mathematics", slug: "mathematics" },
  { name: "Language", slug: "language" },
  { name: "Science & Technology", slug: "science-technology" },
  { name: "Social Studies", slug: "social-studies" },
  { name: "The Arts", slug: "the-arts" },
  { name: "Core French", slug: "core-french" },
  { name: "Health & PE", slug: "health-pe" },
];

// Representative subset, paraphrased from general Ontario curriculum topic
// areas (not a verbatim copy of Ministry documents) — enough to exercise the
// picker/overlay/custom-subject UI end to end. Full library seeding is a
// separate content task, not part of this scaffold.
const expectations: {
  subjectSlug: string;
  grade: number;
  strand: string;
  code: string;
  description: string;
}[] = [
  // Mathematics — Grade 1
  {
    subjectSlug: "mathematics",
    grade: 1,
    strand: "Number Sense",
    code: "B1.1",
    description:
      "Read, represent, compose, and decompose whole numbers up to 50, using a variety of tools and strategies.",
  },
  {
    subjectSlug: "mathematics",
    grade: 1,
    strand: "Number Sense",
    code: "B1.2",
    description: "Count to 50 by 1s, 2s, 5s, and 10s, using a variety of tools and strategies.",
  },
  {
    subjectSlug: "mathematics",
    grade: 1,
    strand: "Number Sense",
    code: "B2.1",
    description: "Add and subtract whole numbers with sums up to 20, using tools and drawings.",
  },
  {
    subjectSlug: "mathematics",
    grade: 1,
    strand: "Measurement",
    code: "E1.1",
    description:
      "Compare, describe, and order objects using measurable attributes, in everyday contexts.",
  },
  // Mathematics — Grade 3
  {
    subjectSlug: "mathematics",
    grade: 3,
    strand: "Number Sense",
    code: "B1.1",
    description:
      "Read, represent, compose, and decompose whole numbers up to 1000, using appropriate tools and strategies.",
  },
  {
    subjectSlug: "mathematics",
    grade: 3,
    strand: "Number Sense",
    code: "B1.4",
    description: "Compare and order whole numbers up to 1000 in various contexts.",
  },
  {
    subjectSlug: "mathematics",
    grade: 3,
    strand: "Number Sense",
    code: "B2.3",
    description:
      "Add and subtract three-digit whole numbers, using appropriate strategies, tools, and algorithms.",
  },
  {
    subjectSlug: "mathematics",
    grade: 3,
    strand: "Algebra",
    code: "C2.1",
    description: "Identify and describe repeating and growing patterns in everyday contexts.",
  },
  // Language — Grade 1
  {
    subjectSlug: "language",
    grade: 1,
    strand: "Reading",
    code: "1.2",
    description:
      "Recognize familiar words and simple phrases in a variety of texts, using knowledge of letter-sound relationships.",
  },
  {
    subjectSlug: "language",
    grade: 1,
    strand: "Reading",
    code: "1.4",
    description:
      "Use pre-reading strategies, such as making predictions from a title or cover, to understand texts.",
  },
  {
    subjectSlug: "language",
    grade: 1,
    strand: "Writing",
    code: "2.1",
    description:
      "Write simple messages and short texts for a small number of specific purposes and audiences.",
  },
  // Language — Grade 3
  {
    subjectSlug: "language",
    grade: 3,
    strand: "Reading",
    code: "1.5",
    description:
      "Identify a variety of text features and explain how they help readers understand a text.",
  },
  {
    subjectSlug: "language",
    grade: 3,
    strand: "Reading",
    code: "1.6",
    description: "Make inferences about texts using stated and implied ideas as evidence.",
  },
  {
    subjectSlug: "language",
    grade: 3,
    strand: "Writing",
    code: "2.2",
    description: "Write longer and more complex texts using a variety of forms.",
  },
];

async function main() {
  const subjectRows = new Map<string, string>();

  for (const s of subjects) {
    const row = await prisma.subject.upsert({
      where: { slug: s.slug },
      update: { name: s.name },
      create: s,
    });
    subjectRows.set(s.slug, row.id);
  }

  for (const e of expectations) {
    const subjectId = subjectRows.get(e.subjectSlug);
    if (!subjectId) throw new Error(`Unknown subject slug: ${e.subjectSlug}`);

    await prisma.curriculumExpectation.upsert({
      where: {
        subjectId_grade_code: { subjectId, grade: e.grade, code: e.code },
      },
      update: { strand: e.strand, description: e.description },
      create: {
        subjectId,
        grade: e.grade,
        strand: e.strand,
        code: e.code,
        description: e.description,
      },
    });
  }

  console.log(
    `Seeded ${subjectRows.size} subjects and ${expectations.length} curriculum expectations.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
