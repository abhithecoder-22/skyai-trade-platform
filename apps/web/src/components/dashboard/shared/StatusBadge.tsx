import { cn } from "@/utils";

const ORDER_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  COMPLIANCE_HOLD: "bg-red-50 text-red-700",
  PAID: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-violet-50 text-violet-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-slate-100 text-slate-500",
  REFUNDED: "bg-slate-100 text-slate-500",
  ACTIVE: "bg-emerald-50 text-emerald-700",
  DRAFT: "bg-slate-100 text-slate-500",
  INACTIVE: "bg-slate-100 text-slate-500",
  REJECTED: "bg-red-50 text-red-700",
  SUSPENDED: "bg-red-50 text-red-700",
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  COMPLIANCE_HOLD: "Compliance Hold",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        ORDER_STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600"
      )}
    >
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}
