"use client";

import { useState } from "react";
import { useReviewComplianceMutation, getErrorMessage } from "@/services";
import { Button } from "@/components/auth/shared";

/** Admin-only: the only way a COMPLIANCE_HOLD order ever leaves that status —
 *  neither the buyer (can't pay) nor the seller (can't ship) has any way to
 *  act on one otherwise. Approving releases it back to PENDING; rejecting
 *  cancels it. */
export function ComplianceReviewForm({ orderId, reason }: { orderId: string; reason: string | null }) {
  const [reviewCompliance, { isLoading }] = useReviewComplianceMutation();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pendingDecision, setPendingDecision] = useState<"APPROVED" | "REJECTED" | null>(null);

  const handleReview = async (decision: "APPROVED" | "REJECTED") => {
    setError("");
    setPendingDecision(decision);
    try {
      await reviewCompliance({ id: orderId, decision, note: note || undefined }).unwrap();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPendingDecision(null);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-dashed border-amber-300 bg-amber-50/50 p-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-700">Admin: compliance review</h3>
      <p className="text-sm text-slate-600">
        This order is on hold{reason ? `: ${reason}` : ""}. Neither the buyer nor seller can act on it until you
        resolve it.
      </p>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-600">Note (optional)</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Export license confirmed with buyer"
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <div className="flex gap-3">
        <Button
          type="button"
          className="h-9 bg-emerald-600 px-4 text-sm hover:bg-emerald-700"
          loading={isLoading && pendingDecision === "APPROVED"}
          disabled={isLoading}
          onClick={() => handleReview("APPROVED")}
        >
          Approve — release order
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="h-9 border-red-200 px-4 text-sm text-red-700 hover:bg-red-50"
          loading={isLoading && pendingDecision === "REJECTED"}
          disabled={isLoading}
          onClick={() => handleReview("REJECTED")}
        >
          Reject — cancel order
        </Button>
      </div>
    </div>
  );
}
