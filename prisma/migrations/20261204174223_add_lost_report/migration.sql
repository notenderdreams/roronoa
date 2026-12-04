-- CreateEnum
CREATE TYPE "LostStatus" AS ENUM ('OPEN', 'MATCH_FOUND', 'RESOLVED', 'CLOSED');

-- CreateTable
CREATE TABLE "lost_report" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "lostAt" TIMESTAMP(3) NOT NULL,
    "imageKey" TEXT,
    "status" "LostStatus" NOT NULL DEFAULT 'OPEN',
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lost_report_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "lost_report_reportId_key" ON "lost_report"("reportId");

-- CreateIndex
CREATE INDEX "lost_report_status_idx" ON "lost_report"("status");

-- CreateIndex
CREATE INDEX "lost_report_ownerId_idx" ON "lost_report"("ownerId");

-- AddForeignKey
ALTER TABLE "lost_report" ADD CONSTRAINT "lost_report_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
