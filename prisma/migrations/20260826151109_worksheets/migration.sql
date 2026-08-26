-- CreateEnum
CREATE TYPE "WorksheetQuestionType" AS ENUM ('MULTIPLE_CHOICE', 'SHORT_ANSWER', 'FREE_RESPONSE');

-- CreateEnum
CREATE TYPE "WorksheetStatus" AS ENUM ('READY', 'SUBMITTED');

-- CreateTable
CREATE TABLE "Worksheet" (
    "id" TEXT NOT NULL,
    "childId" TEXT NOT NULL,
    "curriculumExpectationId" TEXT NOT NULL,
    "difficulty" INTEGER NOT NULL DEFAULT 2,
    "explanation" TEXT NOT NULL,
    "questions" JSONB NOT NULL,
    "answers" JSONB,
    "results" JSONB,
    "score" INTEGER,
    "totalQuestions" INTEGER NOT NULL,
    "status" "WorksheetStatus" NOT NULL DEFAULT 'READY',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "Worksheet_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Worksheet_childId_curriculumExpectationId_idx" ON "Worksheet"("childId", "curriculumExpectationId");

-- AddForeignKey
ALTER TABLE "Worksheet" ADD CONSTRAINT "Worksheet_childId_fkey" FOREIGN KEY ("childId") REFERENCES "Child"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Worksheet" ADD CONSTRAINT "Worksheet_curriculumExpectationId_fkey" FOREIGN KEY ("curriculumExpectationId") REFERENCES "CurriculumExpectation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

