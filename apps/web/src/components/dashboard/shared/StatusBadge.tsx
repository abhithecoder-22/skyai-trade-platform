import { cn } from "@/utils";

// Soft pill = "waiting on someone else"; solid pill = a definitive/resolved
// state — same visual language as a typical task tracker (pale "Pending" vs
// solid "Completed"/"In Progress").
const ORDER_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  COMPLIANCE_HOLD: "bg-red-500 text-white",
  PAID: "bg-emerald-500 text-white",
  SHIPPED: "bg-violet-500 text-white",
  DELIVERED: "bg-green-600 text-white",
  CANCELLED: "bg-slate-100 text-slate-500",
  REFUNDED: "bg-slate-100 text-slate-500",
  ACTIVE: "bg-emerald-500 text-white",
  DRAFT: "bg-slate-100 text-slate-500",
  INACTIVE: "bg-slate-100 text-slate-500",
  REJECTED: "bg-red-500 text-white",
  SUSPENDED: "bg-red-500 text-white",
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  COMPLIANCE_HOLD: "Compliance Hold",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        ORDER_STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600"
      )}
    >
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}
