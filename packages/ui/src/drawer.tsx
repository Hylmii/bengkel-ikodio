"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "./utils";

interface PropsDrawer {
  terbuka: boolean;
  onTutup: () => void;
  posisi?: "kanan" | "kiri";
  judul?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  lebar?: string;
}

export function Drawer(props: Readonly<PropsDrawer>) {
  const {
    terbuka,
    onTutup,
    posisi = "kanan",
    judul,
    children,
    footer,
    lebar = "max-w-md",
  } = props;
  React.useEffect(() => {
    if (!terbuka) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onTutup();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [terbuka, onTutup]);

  if (!terbuka) return null;

  const sisi = posisi === "kanan" ? "right-0" : "left-0";
  const arahBorder =
    posisi === "kanan" ? "border-l-tegas" : "border-r-tegas";

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50"
    >
      <button
        type="button"
        aria-label="Tutup panel"
        onClick={onTutup}
        className="absolute inset-0 bg-besi-900/60 backdrop-blur-sm"
      />
      <aside
        className={cn(
          "absolute top-0 flex h-full w-full flex-col bg-white shadow-tegas-lg dark:bg-besi-800",
          arahBorder,
          "border-besi-900",
          sisi,
          lebar,
        )}
      >
        <header className="flex items-center justify-between gap-4 border-b border-besi-200 p-4 dark:border-besi-700">
          <h2 className="font-heading text-lg uppercase tracking-wide">
            {judul}
          </h2>
          <button
            type="button"
            aria-label="Tutup"
            onClick={onTutup}
            className="rounded-sm p-1 text-besi-600 transition hover:bg-besi-100 hover:text-besi-900 dark:hover:bg-besi-700"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
        {footer && (
          <footer className="flex items-center justify-end gap-2 border-t border-besi-200 bg-krem/50 p-3 dark:border-besi-700 dark:bg-besi-900/40">
            {footer}
          </footer>
        )}
      </aside>
    </div>
  );
}
