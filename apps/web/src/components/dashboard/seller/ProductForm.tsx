"use client";

import { useState } from "react";
import { useCreateProductMutation, useUpdateProductMutation, getErrorMessage } from "@/services";
import { PRODUCT_CATEGORIES } from "@/utils";
import { Button, InputField } from "@/components/auth/shared";
import type { Product } from "@/models";

interface ProductFormProps {
  /** Pass an existing product to edit it in place; omit to create a new listing. */
  product?: Product;
  onDone: () => void;
}

export function ProductForm({ product, onDone }: ProductFormProps) {
  const isEditing = !!product;
  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const isLoading = creating || updating;
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: product?.title ?? "",
    description: product?.description ?? "",
    price: product ? String(product.price) : "",
    currency: product?.currency ?? "USD",
    category: (product?.category ?? PRODUCT_CATEGORIES[0]) as string,
    originCountry: product?.originCountry ?? "",
    hsCode: product?.hsCode ?? "",
    weight: product?.weight ? String(product.weight) : "",
    weightUnit: (product?.weightUnit ?? "KG") as "KG" | "LB",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const payload = {
      title: form.title,
      description: form.description,
      price: Number(form.price),
      currency: form.currency,
      category: form.category,
      originCountry: form.originCountry.toUpperCase(),
      hsCode: form.hsCode || undefined,
      weight: form.weight ? Number(form.weight) : undefined,
      weightUnit: form.weight ? form.weightUnit : undefined,
    };

    try {
      if (isEditing) {
        await updateProduct({ id: product.id, ...payload }).unwrap();
      } else {
        await createProduct(payload).unwrap();
      }
      onDone();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <h3 className="text-base font-semibold text-slate-900">{isEditing ? "Edit listing" : "New listing"}</h3>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <InputField label="Title" name="title" required value={form.title} onChange={set("title")} placeholder="Ethiopian Coffee Beans" />

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-700">Description</label>
        <textarea
          required
          rows={3}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          placeholder="Premium single-origin coffee..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <InputField label="Price" name="price" type="number" min="0" step="0.01" required value={form.price} onChange={set("price")} />
        <InputField label="Currency" name="currency" required value={form.currency} onChange={set("currency")} />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-700">Category</label>
        <select
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        >
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <InputField
          label="Origin country (ISO 2-letter)"
          name="originCountry"
          required
          maxLength={2}
          value={form.originCountry}
          onChange={set("originCountry")}
          placeholder="US"
        />
        <InputField
          label="HS code (optional)"
          name="hsCode"
          value={form.hsCode}
          onChange={set("hsCode")}
          placeholder="0901.11"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <InputField label="Weight (optional)" name="weight" type="number" min="0" step="0.01" value={form.weight} onChange={set("weight")} />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700">Weight unit</label>
          <select
            value={form.weightUnit}
            onChange={(e) => setForm((f) => ({ ...f, weightUnit: e.target.value as "KG" | "LB" }))}
            className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="KG">KG</option>
            <option value="LB">LB</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={isLoading}>
          {isEditing ? "Save changes" : "Publish listing"}
        </Button>
      </div>
    </form>
  );
}
