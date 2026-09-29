import { cn } from "@/utils";
import type { OrderStatus } from "@/models";

// The order's coarse lifecycle — distinct from ShipmentProgress's finer
// carrier-checkpoint pipeline, which only exists once an order reaches
// SHIPPED. COMPLIANCE_HOLD/CANCELLED/REFUNDED aren't steps on this line;
// they're rendered as a separate banner since they can interrupt it.
const LIFECYCLE_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "PENDING", label: "Order placed" },
  { status: "PAID", label: "Confirmed" },
  { status: "SHIPPED", label: "Dispatched" },
  { status: "DELIVERED", label: "Delivered" },
];

function stepIndex(status: OrderStatus): number {
  return LIFECYCLE_STEPS.findIndex((s) => s.status === status);
}

export function OrderStatusStepper({ status }: { status: OrderStatus }) {
  const isTerminated = status === "CANCELLED" || status === "REFUNDED";
  const isHeld = status === "COMPLIANCE_HOLD";

  if (isTerminated) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-3 text-sm font-medium text-slate-600">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-300 text-xs text-white">✕</span>
        {status === "CANCELLED" ? "Order cancelled" : "Order refunded"}
      </div>
    );
  }

  // On hold, still show the line at "Order placed" — it hasn't progressed
  // past that yet — the red banner elsewhere explains why.
  const currentIndex = isHeld ? 0 : stepIndex(status);

  return (
    <div className="flex items-center">
      {LIFECYCLE_STEPS.map((step, i) => {
        const done = i <= currentIndex;
        const isLast = i === LIFECYCLE_STEPS.length - 1;
        return (
          <div key={step.status} className={cn("flex items-center", !isLast && "flex-1")}>
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition",
                  done ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-500"
                )}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                className={cn(
                  "mt-1.5 w-24 text-center text-xs leading-tight",
                  done ? "font-medium text-slate-800" : "text-slate-400"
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
  );
}
