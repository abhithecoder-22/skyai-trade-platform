"use client";

import type { UserRole } from "@/models";
import { cn } from "@/utils";
import { USER_ROLES } from "@/utils/auth";

interface RoleSelectorProps {
  value: Extract<UserRole, "BUYER" | "SELLER">;
  onChange: (role: Extract<UserRole, "BUYER" | "SELLER">) => void;
}

export function RoleSelector({ value, onChange }: RoleSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
      {USER_ROLES.map((role) => {
        const selected = value === role.value;
        const inputId = `role-${role.value.toLowerCase()}`;

        return (
          <label
            key={role.value}
            htmlFor={inputId}
            className={cn(
              "relative cursor-pointer select-none rounded-xl p-px transition active:scale-[0.98]",
              selected
                ? "bg-gradient-to-br from-brand-600 to-sky-400 shadow-sm"
                : "bg-slate-200 hover:bg-slate-300"
            )}
          >
            <input
              id={inputId}
              type="radio"
              name="account-role"
              value={role.value}
              checked={selected}
              onChange={() => onChange(role.value)}
              className="sr-only"
            />
            <div
              className={cn(
                "flex h-full flex-col justify-center gap-0.5 rounded-[11px] px-4 py-4 text-left transition",
                selected ? "bg-brand-50" : "bg-white"
              )}
            >
              <span
                className={cn(
                  "text-sm font-semibold leading-tight",
                  selected ? "text-brand-700" : "text-slate-800"
                )}
              >
                {role.label}
              </span>
              <span className="whitespace-nowrap text-xs leading-tight text-slate-500">
                {role.description}
              </span>
            </div>

            {selected && (
              <span className="absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600">
                <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 fill-none stroke-white stroke-2">
                  <path d="M2.5 6.5 5 9l4.5-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}
