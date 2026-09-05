"use client";

import { useState } from "react";
import { useShipOrderMutation, getErrorMessage } from "@/services";
import { Button, InputField } from "@/components/auth/shared";

export function ShipOrderForm({ orderId, onDone }: { orderId: string; onDone: () => void }) {
  const [shipOrder, { isLoading }] = useShipOrderMutation();
  const [trackingNumber, setTrackingNumber] = useState("");
  const [carrier, setCarrier] = useState("DHL");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await shipOrder({ id: orderId, trackingNumber, carrier }).unwrap();
      onDone();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3 rounded-lg bg-slate-50 p-3">
      <div className="w-40">
        <label className="mb-1 block text-xs font-medium text-slate-600">Carrier</label>
        <select
          value={carrier}
          onChange={(e) => setCarrier(e.target.value)}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm outline-none focus:border-brand-500"
        >
          <option value="DHL">DHL</option>
          <option value="FedEx">FedEx</option>
          <option value="Other">Other</option>
        </select>
      </div>
      <div className="flex-1 min-w-[160px]">
        <InputField
          label="Tracking number"
          name="trackingNumber"
          required
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          className="h-9"
        />
      </div>
      <Button type="submit" loading={isLoading} className="h-9">
        Mark shipped
      </Button>
      {error && <p className="w-full text-xs text-red-600">{error}</p>}
    </form>
  );
}
