"use client";

import { useState } from "react";
import {
  useGetAdminHsCodesQuery,
  useCreateHsCodeMutation,
  useUpdateHsCodeMutation,
  useDeleteHsCodeMutation,
  getErrorMessage,
} from "@/services";
import { EmptyState, LoadingRows, Pagination } from "@/components/dashboard/shared";
import { Button, InputField } from "@/components/auth/shared";

const PAGE_SIZE = 10;

export function HsCodesManager() {
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: "", description: "", chapter: "", requiresLicense: false });
  const [error, setError] = useState("");

  const { data, isLoading } = useGetAdminHsCodesQuery({ page, limit: PAGE_SIZE });
  const [createHsCode, { isLoading: creating }] = useCreateHsCodeMutation();
  const [updateHsCode] = useUpdateHsCodeMutation();
  const [deleteHsCode] = useDeleteHsCodeMutation();

  const items = data?.data ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createHsCode(form).unwrap();
      setForm({ code: "", description: "", chapter: "", requiresLicense: false });
      setShowForm(false);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!window.confirm(`Remove HS code ${code}? This cannot be undone.`)) return;
    await deleteHsCode(id);
  };

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">HS codes</h2>
        {!showForm && (
          <Button className="h-9 px-3" onClick={() => setShowForm(true)}>
            + Add HS code
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-4 space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <div className="grid grid-cols-3 gap-3">
            <InputField
              label="Code"
              name="code"
              required
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
              placeholder="0901.11"
            />
            <InputField
              label="Chapter"
              name="chapter"
              required
              value={form.chapter}
              onChange={(e) => setForm((f) => ({ ...f, chapter: e.target.value }))}
              placeholder="09"
            />
            <div className="flex items-end pb-2.5">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.requiresLicense}
                  onChange={(e) => setForm((f) => ({ ...f, requiresLicense: e.target.checked }))}
                />
                Requires export license
              </label>
            </div>
          </div>
          <InputField
            label="Description"
            name="description"
            required
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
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
        <EmptyState message="No HS codes yet." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-indigo-50/70">
                <tr>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Sr. No</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Code</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Description</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">Chapter</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700">License</th>
                  <th className="px-4 py-3.5 font-semibold text-slate-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((hs, i) => (
                  <tr key={hs.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3.5 text-slate-400">{(page - 1) * PAGE_SIZE + i + 1}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-900">{hs.code}</td>
                    <td className="px-4 py-3.5 text-slate-600">{hs.description}</td>
                    <td className="px-4 py-3.5 text-slate-600">{hs.chapter}</td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => updateHsCode({ id: hs.id, requiresLicense: !hs.requiresLicense })}
                        className={
                          hs.requiresLicense
                            ? "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
                            : "rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500"
                        }
                      >
                        {hs.requiresLicense ? "Required" : "Not required"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(hs.id, hs.code)}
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
