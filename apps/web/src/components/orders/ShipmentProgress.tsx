import { cn } from "@/utils";
import type { ShipmentInfo, ShipmentStatus } from "@/models";

// The pipeline's forward-only order — mirrors PIPELINE_ORDER in the API's
// OrderService.advanceShipment. EXCEPTION isn't a step on this line; it's
// rendered as a separate alert since it can happen from any stage.
const PIPELINE_STEPS: { status: ShipmentStatus; label: string }[] = [
  { status: "LABEL_CREATED", label: "Label created" },
  { status: "PICKED_UP", label: "Picked up" },
  { status: "IN_TRANSIT", label: "In transit" },
  { status: "CUSTOMS", label: "Customs" },
  { status: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { status: "DELIVERED", label: "Delivered" },
];

const STATUS_LABELS: Record<ShipmentStatus, string> = {
  PENDING: "Pending",
  LABEL_CREATED: "Label created",
  PICKED_UP: "Picked up",
  IN_TRANSIT: "In transit",
  CUSTOMS: "Customs",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  EXCEPTION: "Exception",
};

function stepIndex(status: ShipmentStatus): number {
  return PIPELINE_STEPS.findIndex((s) => s.status === status);
}

export function ShipmentProgress({ shipment }: { shipment: ShipmentInfo }) {
  const isException = shipment.status === "EXCEPTION";
  // While in exception, still show progress up through the last real
  // checkpoint reached (the event just before the exception was logged).
  const lastRealStatus = isException
    ? [...shipment.events].reverse().find((e) => e.status !== "EXCEPTION")?.status
    : shipment.status;
  const currentIndex = lastRealStatus ? stepIndex(lastRealStatus) : -1;

  return (
    <div className="space-y-5">
      {isException && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <span className="font-semibold">Delivery exception</span>
          {shipment.currentLocation && <span> — {shipment.currentLocation}</span>}
        </div>
      )}

      {/* Stepper */}
      <div className="flex items-center">
        {PIPELINE_STEPS.map((step, i) => {
          const done = i <= currentIndex;
          const isLast = i === PIPELINE_STEPS.length - 1;
          return (
            <div key={step.status} className={cn("flex items-center", !isLast && "flex-1")}>
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition",
                    done ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-500"
                  )}
                >
                  {done ? "✓" : i + 1}
                </div>
                <span
                  className={cn(
                    "mt-1.5 w-20 text-center text-[11px] leading-tight",
                    done ? "font-medium text-slate-700" : "text-slate-400"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {!isLast && (
                <div className={cn("mx-1 h-0.5 flex-1 rounded", i < currentIndex ? "bg-brand-600" : "bg-slate-200")} />
              )}
            </div>
          );
        })}
      </div>

      {shipment.currentLocation && !isException && (
        <p className="text-sm text-slate-600">
          Currently at <span className="font-medium text-slate-900">{shipment.currentLocation}</span>
        </p>
      )}

      {/* Checkpoint history */}
      {shipment.events.length > 0 && (
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Tracking history</h3>
          <ol className="space-y-3">
            {[...shipment.events].reverse().map((event) => (
              <li key={event.id} className="flex gap-3 text-sm">
                <span
                  className={cn(
                    "mt-1 h-2 w-2 shrink-0 rounded-full",
                    event.status === "EXCEPTION" ? "bg-red-500" : "bg-brand-600"
                  )}
                />
                <div>
                  <p className="font-medium text-slate-800">
                    {STATUS_LABELS[event.status]} — {event.location}
                  </p>
                  {event.note && <p className="text-slate-500">{event.note}</p>}
                  <p className="text-xs text-slate-400">{new Date(event.createdAt).toLocaleString()}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
