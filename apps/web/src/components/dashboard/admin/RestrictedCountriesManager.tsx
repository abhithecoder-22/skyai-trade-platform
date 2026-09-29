"use client";

import { useState } from "react";
import {
  useGetAdminRestrictedCountriesQuery,
  useCreateRestrictedCountryMutation,
  useUpdateRestrictedCountryMutation,
  useDeleteRestrictedCountryMutation,
  getErrorMessage,
} from "@/services";
import { EmptyState, LoadingRows, Pagination } from "@/components/dashboard/shared";
import { Button, InputField } from "@/components/auth/shared";

const PAGE_SIZE = 10;

export function RestrictedCountriesManager() {
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ countryCode: "", hsCodePattern: "", reason: "" });
  const [error, setError] = useState("");

  const { data, isLoading } = useGetAdminRestrictedCountriesQuery({ page, limit: PAGE_SIZE });
  const [createRestrictedCountry, { isLoading: creating }] = useCreateRestrictedCountryMutation();
  const [updateRestrictedCountry] = useUpdateRestrictedCountryMutation();
  const [deleteRestrictedCountry] = useDeleteRestrictedCountryMutation();

  const items = data?.data ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createRestrictedCountry({
        countryCode: form.countryCode.toUpperCase(),
        hsCodePattern: form.hsCodePattern || undefined,
        reason: form.reason,
      }).unwrap();
      setForm({ countryCode: "", hsCodePattern: "", reason: "" });
      setShowForm(false);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string, countryCode: string) => {
    if (!window.confirm(`Remove the restriction for ${countryCode}? This cannot be undone.`)) return;
    await deleteRestrictedCountry(id);
  };

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">Restricted countries</h2>
        {!showForm && (
          <Button className="h-9 px-3" onClick={() => setShowForm(true)}>
            + Add restriction
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-4 space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Country code (ISO 2-letter)"
              name="countryCode"
              required
              maxLength={2}
              value={form.countryCode}
              onChange={(e) => setForm((f) => ({ ...f, countryCode: e.target.value }))}
              placeholder="KP"
            />
            <InputField
              label="HS code prefix (optional — blanket ban if empty)"
              name="hsCodePattern"
              value={form.hsCodePattern}
              onChange={(e) => setForm((f) => ({ ...f, hsCodePattern: e.target.value }))}
              placeholder="09"
            />
          </div>
          <InputField
            label="Reason"
            name="reason"
            required
            value={form.reason}
            onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
            placeholder="Comprehensive trade sanctions"
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Add
            </Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <LoadingRows />
      ) : items.length === 0 ? (
        <EmptyState message="No restricted countries configured." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-indigo-50/70">
                <tr>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Sr. No</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Country</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">HS prefix</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Reason</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((rc, i) => (
                  <tr key={rc.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3.5 text-slate-400">{(page - 1) * PAGE_SIZE + i + 1}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">{rc.countryCode}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-600">{rc.hsCodePattern ?? "— (all)"}</td>
                    <td className="px-4 py-3.5 text-slate-600">{rc.reason}</td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => updateRestrictedCountry({ id: rc.id, isActive: !rc.isActive })}
                        className={
                          rc.isActive
                            ? "rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white"
                            : "rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500"
                        }
                      >
                        {rc.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(rc.id, rc.countryCode)}
                        className="text-xs font-medium text-red-600 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} limit={PAGE_SIZE} total={data?.meta.total ?? 0} onPageChange={setPage} />
        </div>
      )}
    </section>
  );
}
