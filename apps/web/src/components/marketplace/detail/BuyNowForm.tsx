"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TokenUtil } from "@/utils";
import { useCreateOrderMutation, getErrorMessage } from "@/services";
import { Button, InputField } from "@/components/auth/shared";

export function BuyNowForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    quantity: "1",
    fullName: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleClick = () => {
    if (!TokenUtil.exists()) {
      router.push("/auth/login");
      return;
    }
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const result = await createOrder({
        productId,
        quantity: Number(form.quantity),
        shippingAddress: {
          fullName: form.fullName,
          street: form.street,
          city: form.city,
          state: form.state || undefined,
          postalCode: form.postalCode,
          country: form.country.toUpperCase(),
        },
      }).unwrap();
      router.push(`/orders/${result.data.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!open) {
    return (
      <Button onClick={handleClick} className="w-full">
        Buy now
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="text-sm font-semibold text-slate-900">Shipping details</h3>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <InputField label="Quantity" name="quantity" type="number" min="1" required value={form.quantity} onChange={set("quantity")} />
      <InputField label="Full name" name="fullName" required value={form.fullName} onChange={set("fullName")} />
      <InputField label="Street address" name="street" required value={form.street} onChange={set("street")} />
      <div className="grid grid-cols-2 gap-3">
        <InputField label="City" name="city" required value={form.city} onChange={set("city")} />
        <InputField label="State (optional)" name="state" value={form.state} onChange={set("state")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <InputField label="Postal code" name="postalCode" required value={form.postalCode} onChange={set("postalCode")} />
        <InputField label="Country (ISO 2-letter)" name="country" required maxLength={2} value={form.country} onChange={set("country")} placeholder="US" />
      </div>

      <div className="flex justify-end gap-3 pt-1">
        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button type="submit" loading={isLoading}>
          Place order
        </Button>
      </div>
    </form>
  );
}
