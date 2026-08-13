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
              "relative cursor-pointer select-none rounded-lg border px-4 py-3 text-left transition",
              "hover:border-slate-300 active:scale-[0.98]",
              selected
                ? "border-brand-600 bg-brand-50 shadow-sm ring-2 ring-brand-600/20"
                : "border-slate-200 bg-white"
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
            <span
              className={cn(
                "block text-sm font-semibold",
                selected ? "text-brand-700" : "text-slate-800"
              )}
            >
              {role.label}
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">{role.description}</span>
          </label>
        );
      })}
    </div>
  );
}
