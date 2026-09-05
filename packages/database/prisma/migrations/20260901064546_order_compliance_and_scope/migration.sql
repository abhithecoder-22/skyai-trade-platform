-- AlterEnum
ALTER TYPE "OrderStatus" ADD VALUE 'COMPLIANCE_HOLD';

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "isInternational" BOOLEAN NOT NULL DEFAULT false;
