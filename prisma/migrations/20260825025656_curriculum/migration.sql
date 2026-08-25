-- CreateEnum
CREATE TYPE "CurriculumOverrideType" AS ENUM ('SKIP', 'REPLACE', 'ADD');

-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('VIDEO', 'LESSON_PLAN');

-- CreateTable
CREATE TABLE "Subject" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumExpectation" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "grade" INTEGER NOT NULL,
    "strand" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "uploadedByParentId" TEXT,
    "sourceLabel" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CurriculumExpectation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChildCurriculumOverride" (
    "id" TEXT NOT NULL,
    "childId" TEXT NOT NULL,
    "type" "CurriculumOverrideType" NOT NULL,
    "baseExpectationId" TEXT,
    "subjectId" TEXT,
    "grade" INTEGER,
    "text" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChildCurriculumOverride_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomSubject" (
    "id" TEXT NOT NULL,
    "parentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomSubject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Resource" (
    "id" TEXT NOT NULL,
    "type" "ResourceType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "url" TEXT,
    "body" TEXT,
    "curriculumExpectationId" TEXT,
    "customSubjectId" TEXT,
    "addedByParentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_ChildToCustomSubject" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ChildToCustomSubject_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Subject_name_key" ON "Subject"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Subject_slug_key" ON "Subject"("slug");

-- CreateIndex
CREATE INDEX "_ChildToCustomSubject_B_index" ON "_ChildToCustomSubject"("B");

-- AddForeignKey
ALTER TABLE "CurriculumExpectation" ADD CONSTRAINT "CurriculumExpectation_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurriculumExpectation" ADD CONSTRAINT "CurriculumExpectation_uploadedByParentId_fkey" FOREIGN KEY ("uploadedByParentId") REFERENCES "Parent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChildCurriculumOverride" ADD CONSTRAINT "ChildCurriculumOverride_childId_fkey" FOREIGN KEY ("childId") REFERENCES "Child"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChildCurriculumOverride" ADD CONSTRAINT "ChildCurriculumOverride_baseExpectationId_fkey" FOREIGN KEY ("baseExpectationId") REFERENCES "CurriculumExpectation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChildCurriculumOverride" ADD CONSTRAINT "ChildCurriculumOverride_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomSubject" ADD CONSTRAINT "CustomSubject_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Parent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_curriculumExpectationId_fkey" FOREIGN KEY ("curriculumExpectationId") REFERENCES "CurriculumExpectation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_customSubjectId_fkey" FOREIGN KEY ("customSubjectId") REFERENCES "CustomSubject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_addedByParentId_fkey" FOREIGN KEY ("addedByParentId") REFERENCES "Parent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ChildToCustomSubject" ADD CONSTRAINT "_ChildToCustomSubject_A_fkey" FOREIGN KEY ("A") REFERENCES "Child"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ChildToCustomSubject" ADD CONSTRAINT "_ChildToCustomSubject_B_fkey" FOREIGN KEY ("B") REFERENCES "CustomSubject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
