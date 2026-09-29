-- Expand ShipmentStatus with a richer, manual logistics pipeline (stand-in
-- for real DHL/FedEx tracking webhooks until that integration is built).
ALTER TYPE "ShipmentStatus" ADD VALUE 'LABEL_CREATED';
ALTER TYPE "ShipmentStatus" ADD VALUE 'PICKED_UP';
ALTER TYPE "ShipmentStatus" ADD VALUE 'CUSTOMS';
ALTER TYPE "ShipmentStatus" ADD VALUE 'OUT_FOR_DELIVERY';
ALTER TYPE "ShipmentStatus" ADD VALUE 'EXCEPTION';

-- Denormalized latest checkpoint location for quick display.
ALTER TABLE "shipments" ADD COLUMN "currentLocation" TEXT;

-- Audit trail of pipeline checkpoints behind the progress bar; also what an
-- admin's "advance shipment" action appends to.
CREATE TABLE "shipment_events" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "status" "ShipmentStatus" NOT NULL,
    "location" TEXT NOT NULL,
    "note" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shipment_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "shipment_events_shipmentId_idx" ON "shipment_events"("shipmentId");

ALTER TABLE "shipment_events" ADD CONSTRAINT "shipment_events_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "shipments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
