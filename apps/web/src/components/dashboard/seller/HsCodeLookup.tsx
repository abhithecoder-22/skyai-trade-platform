"use client";

import { useEffect, useState } from "react";
import { useSearchHsCodesQuery } from "@/services";

interface HsCodeLookupProps {
  value: string;
  onChange: (code: string) => void;
}

/** A free-text HS code field with a live search-as-you-type dropdown against
 *  the compliance module's HS code database (GET /compliance/hs-codes/search). */
export function HsCodeLookup({ value, onChange }: HsCodeLookupProps) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isFetching } = useSearchHsCodesQuery(debounced, { skip: debounced.trim().length < 2 });
  const results = data?.data ?? [];

  const handleSelect = (code: string) => {
    setQuery(code);
    onChange(code);
    setOpen(false);
  };

  return (
    <div className="relative space-y-1.5">
      <label className="block text-sm font-medium text-slate-700">HS code (optional)</label>
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Search by code or description, e.g. coffee"
        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
      />

      {open && debounced.trim().length >= 2 && (
        <div className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          {isFetching ? (
            <p className="px-3 py-2 text-xs text-slate-400">Searching…</p>
          ) : results.length === 0 ? (
            <p className="px-3 py-2 text-xs text-slate-400">No matching HS codes.</p>
          ) : (
            results.map((hs) => (
              <button
                type="button"
                key={hs.code}
                onMouseDown={() => handleSelect(hs.code)}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
              >
                <span className="font-medium text-slate-900">{hs.code}</span>
                <span className="ml-2 text-slate-500">{hs.description}</span>
                {hs.requiresLicense && (
                  <span className="ml-2 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                    license required
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
