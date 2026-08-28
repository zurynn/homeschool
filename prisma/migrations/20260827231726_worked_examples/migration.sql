-- CreateTable
CREATE TABLE "WorkedExample" (
    "id" TEXT NOT NULL,
    "curriculumExpectationId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "solution" TEXT NOT NULL,
    "addedByParentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkedExample_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "WorkedExample" ADD CONSTRAINT "WorkedExample_curriculumExpectationId_fkey" FOREIGN KEY ("curriculumExpectationId") REFERENCES "CurriculumExpectation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkedExample" ADD CONSTRAINT "WorkedExample_addedByParentId_fkey" FOREIGN KEY ("addedByParentId") REFERENCES "Parent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

