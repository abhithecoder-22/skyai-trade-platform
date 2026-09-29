"use client";

import { useEffect, useState } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { useSearchHsCodesQuery } from "@/services";

interface HsCodeLookupProps {
  value: string;
  onChange: (code: string) => void;
}

/** A free-text HS code field with a live search-as-you-type dropdown against
 *  the compliance module's HS code database (GET /compliance/hs-codes/search).
 *
 *  The results list is rendered through a Radix Popover portal rather than a
 *  plain `position: absolute` div — this form scrolls internally (see
 *  ProductForm's `overflow-y-auto`), and a field near the bottom of that
 *  scroll area would otherwise clip an absolutely-positioned dropdown right
 *  out of view, making its options impossible to click. */
export function HsCodeLookup({ value, onChange }: HsCodeLookupProps) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [debounced, setDebounced] = useState(value);

  // Keep the visible text in sync when the code is set from outside this
  // component — e.g. the "Suggest with AI" list in ProductForm calls
  // onChange(code) directly without going through this input, so without
  // this the box would silently keep showing its old value.
  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const showDropdown = open && debounced.trim().length >= 2;
  const { data, isFetching } = useSearchHsCodesQuery(debounced, { skip: !showDropdown });
  const results = data?.data ?? [];

  const handleSelect = (code: string) => {
    setQuery(code);
    onChange(code);
    setOpen(false);
  };

  return (
    <PopoverPrimitive.Root open={showDropdown}>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-700">HS code (optional)</label>
        <PopoverPrimitive.Anchor asChild>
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
        </PopoverPrimitive.Anchor>
      </div>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          onOpenAutoFocus={(e) => e.preventDefault()}
          side="bottom"
          align="start"
          sideOffset={4}
          className="z-50 max-h-56 w-[var(--radix-popover-trigger-width)] overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg"
        >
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
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
