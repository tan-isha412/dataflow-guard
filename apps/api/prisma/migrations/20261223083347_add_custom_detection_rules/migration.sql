-- CreateTable
CREATE TABLE "custom_detection_rules" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "pattern" TEXT NOT NULL,
    "sensitivity" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 0.8,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "custom_detection_rules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "custom_detection_rules_organizationId_idx" ON "custom_detection_rules"("organizationId");

-- AddForeignKey
ALTER TABLE "custom_detection_rules" ADD CONSTRAINT "custom_detection_rules_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
