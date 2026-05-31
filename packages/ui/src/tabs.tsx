"use client";

import * as React from "react";
import { cn } from "./utils";

interface ItemTab {
  nilai: string;
  label: React.ReactNode;
  konten: React.ReactNode;
  nonaktif?: boolean;
}

interface PropsTabs {
  daftar: ItemTab[];
  nilaiAwal?: string;
  nilai?: string;
  onUbah?: (nilai: string) => void;
  className?: string;
}

export function Tabs(props: Readonly<PropsTabs>) {
  const { daftar, nilaiAwal, nilai, onUbah, className } = props;
  const [internal, setInternal] = React.useState(
    nilaiAwal ?? daftar[0]?.nilai ?? "",
  );
  const aktif = nilai ?? internal;

  function pilih(n: string) {
    if (nilai === undefined) setInternal(n);
    onUbah?.(n);
  }

  const isi = daftar.find((d) => d.nilai === aktif);

  return (
    <div className={className}>
      <div
        role="tablist"
        className="flex flex-wrap gap-1 border-b-tegas border-besi-900"
      >
        {daftar.map((d) => {
          const dipilih = d.nilai === aktif;
          return (
            <button
              key={d.nilai}
              role="tab"
              type="button"
              aria-selected={dipilih}
              aria-controls={`panel-${d.nilai}`}
              id={`tab-${d.nilai}`}
              disabled={d.nonaktif}
              onClick={() => pilih(d.nilai)}
              className={cn(
                "border-tegas border-b-0 px-4 py-2 text-sm font-semibold uppercase tracking-wide transition",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-karat-600",
                dipilih
                  ? "border-besi-900 bg-karat-600 text-krem"
                  : "border-transparent text-besi-700 hover:text-besi-900 dark:text-besi-300",
                d.nonaktif && "cursor-not-allowed opacity-50",
              )}
            >
              {d.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`panel-${aktif}`}
        aria-labelledby={`tab-${aktif}`}
        className="pt-4"
      >
        {isi?.konten}
      </div>
    </div>
  );
}
