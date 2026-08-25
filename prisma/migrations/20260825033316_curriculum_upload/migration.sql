-- CreateEnum
CREATE TYPE "CurriculumUploadStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETE', 'FAILED');

-- CreateTable
CREATE TABLE "CurriculumUpload" (
    "id" TEXT NOT NULL,
    "parentId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "sourceLabel" TEXT NOT NULL,
    "status" "CurriculumUploadStatus" NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "expectationsCreated" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CurriculumUpload_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CurriculumUpload" ADD CONSTRAINT "CurriculumUpload_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Parent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

