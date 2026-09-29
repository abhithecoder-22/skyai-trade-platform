"use client";

import { useState } from "react";
import { useAdvanceShipmentMutation, getErrorMessage } from "@/services";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/auth/shared";
import type { ShipmentInfo, ShipmentStatus } from "@/models";

// Mirrors PIPELINE_ORDER in the API's OrderService.advanceShipment — the
// admin can only move a shipment forward (or flag EXCEPTION from anywhere).
const PIPELINE_ORDER: ShipmentStatus[] = [
  "PENDING",
  "LABEL_CREATED",
  "PICKED_UP",
  "IN_TRANSIT",
  "CUSTOMS",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

const STATUS_LABELS: Record<Exclude<ShipmentStatus, "PENDING">, string> = {
  LABEL_CREATED: "Label created",
  PICKED_UP: "Picked up",
  IN_TRANSIT: "In transit",
  CUSTOMS: "Customs",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  EXCEPTION: "Exception",
};

/** Admin-only manual logistics control: moves a shipment forward one
 *  checkpoint at a time (or flags an exception), standing in for real
 *  DHL/FedEx tracking webhooks until that integration is built. */
export function AdminAdvanceShipmentForm({ orderId, shipment }: { orderId: string; shipment: ShipmentInfo }) {
  const [advanceShipment, { isLoading }] = useAdvanceShipmentMutation();

  // While in EXCEPTION, forward options resume from the last real checkpoint
  // reached (the event just before the exception was logged) — not from
  // EXCEPTION itself, which isn't a step on the pipeline at all.
  const lastRealStatus =
    shipment.status === "EXCEPTION"
      ? ([...shipment.events].reverse().find((e) => e.status !== "EXCEPTION")?.status ?? "PENDING")
      : shipment.status;
  const currentIndex = PIPELINE_ORDER.indexOf(lastRealStatus);
  const forwardOptions = PIPELINE_ORDER.slice(currentIndex + 1) as Exclude<ShipmentStatus, "PENDING">[];
  const alreadyDelivered = lastRealStatus === "DELIVERED";
  const options = alreadyDelivered ? [] : [...forwardOptions, "EXCEPTION" as const];

  const [status, setStatus] = useState<Exclude<ShipmentStatus, "PENDING">>(options[0] ?? "EXCEPTION");
  const [location, setLocation] = useState(shipment.currentLocation ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (alreadyDelivered) return null; // nothing further to move to

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    try {
      await advanceShipment({ id: orderId, status, location, note: note || undefined }).unwrap();
      setSuccess(true);
      setNote("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-dashed border-brand-300 bg-brand-50/40 p-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-brand-700">Admin: move shipment</h3>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
      {success && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">Shipment advanced.</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-slate-600">Move to</label>
          <Select value={status} onValueChange={(v) => setStatus(v as Exclude<ShipmentStatus, "PENDING">)}>
            <SelectTrigger className="h-9 bg-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-slate-600">Location</label>
          <input
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Frankfurt Customs Hub, DE"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-600">Note (optional)</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Held for random inspection"
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <Button type="submit" loading={isLoading} className="h-9 px-4 text-sm">
        Advance shipment
      </Button>
    </form>
  );
}
