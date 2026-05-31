"use client";

import * as React from "react";
import { cn } from "./utils";

export type PropsInputBerlabel = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  galat?: boolean;
  pesanGalat?: string;
};

// Input dengan label mengambang (floating label).
//
// Label akan duduk di tengah field saat input kosong & belum fokus,
// lalu naik ke garis border atas saat input diisi atau di-fokus.
// Implementasi memakai peer + placeholder-shown agar tidak butuh state JS.
export const InputBerlabel = React.forwardRef<HTMLInputElement, PropsInputBerlabel>(
  ({ className, label, galat, pesanGalat, id, type = "text", ...sisa }, ref) => {
    const reactId = React.useId();
    const idInput = id ?? `input-${reactId}`;
    return (
      <div className="w-full">
        <div className="relative">
          <input
            ref={ref}
            id={idInput}
            type={type}
            placeholder=" "
            className={cn(
              "peer flex h-12 w-full rounded border-tegas border-besi-300 bg-white px-3 pt-4 pb-1 text-sm",
              "text-besi-900 focus-visible:outline-none focus-visible:border-karat-600",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "dark:bg-besi-800 dark:text-krem dark:border-besi-700",
              galat && "border-pertalite focus-visible:border-pertalite",
              className,
            )}
            {...sisa}
          />
          <label
            htmlFor={idInput}
            className={cn(
              "pointer-events-none absolute left-3 top-1 text-[0.65rem] font-semibold uppercase tracking-wide text-besi-600 transition-all",
              // Posisi label saat input kosong (placeholder masih terlihat).
              "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-placeholder-shown:normal-case peer-placeholder-shown:text-besi-400",
              // Posisi label saat fokus atau sudah diisi.
              "peer-focus:top-1 peer-focus:translate-y-0 peer-focus:text-[0.65rem] peer-focus:font-semibold peer-focus:uppercase peer-focus:text-karat-700",
              "dark:text-besi-300 dark:peer-placeholder-shown:text-besi-500 dark:peer-focus:text-karat-400",
              galat && "text-pertalite peer-focus:text-pertalite",
            )}
          >
            {label}
          </label>
        </div>
        {galat && pesanGalat ? (
          <p className="mt-1 text-xs font-medium text-pertalite" role="alert">
            {pesanGalat}
          </p>
        ) : null}
      </div>
    );
  },
);
InputBerlabel.displayName = "InputBerlabel";
