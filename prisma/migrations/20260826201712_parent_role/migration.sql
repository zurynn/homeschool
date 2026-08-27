-- CreateEnum
CREATE TYPE "ParentRole" AS ENUM ('ADMIN', 'PARENT');

-- AlterTable
ALTER TABLE "Parent" ADD COLUMN     "role" "ParentRole" NOT NULL DEFAULT 'PARENT';

