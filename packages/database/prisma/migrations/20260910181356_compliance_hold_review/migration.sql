-- Admin resolution of a COMPLIANCE_HOLD order — previously a dead end with
-- no way for anyone to release or reject it.
ALTER TABLE "orders" ADD COLUMN "complianceReviewDecision" TEXT;
ALTER TABLE "orders" ADD COLUMN "complianceReviewNote" TEXT;
ALTER TABLE "orders" ADD COLUMN "complianceReviewedById" TEXT;
ALTER TABLE "orders" ADD COLUMN "complianceReviewedAt" TIMESTAMP(3);
