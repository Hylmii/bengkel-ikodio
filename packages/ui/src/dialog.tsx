"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "./utils";

interface PropsDialog {
  terbuka: boolean;
  onTutup: () => void;
  judul?: React.ReactNode;
  deskripsi?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  ukuran?: "sm" | "md" | "lg";
  className?: string;
}

const lebar: Record<NonNullable<PropsDialog["ukuran"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

export function Dialog(props: Readonly<PropsDialog>) {
  const {
    terbuka,
    onTutup,
    judul,
    deskripsi,
    children,
    footer,
    ukuran = "md",
    className,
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={judul ? "dialog-judul" : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Tutup dialog"
        onClick={onTutup}
        className="absolute inset-0 bg-besi-900/60 backdrop-blur-sm"
      />
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-md border-tegas border-besi-900 bg-white shadow-tegas-lg dark:bg-besi-800",
          lebar[ukuran],
          className,
        )}
      >
        {(judul || deskripsi) && (
          <div className="flex items-start justify-between gap-4 border-b border-besi-200 p-4 dark:border-besi-700">
            <div>
              {judul && (
                <h2
                  id="dialog-judul"
                  className="font-heading text-lg uppercase tracking-wide"
                >
                  {judul}
                </h2>
              )}
              {deskripsi && (
                <p className="mt-1 text-sm text-besi-600 dark:text-besi-300">
                  {deskripsi}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Tutup"
              onClick={onTutup}
              className="rounded-sm p-1 text-besi-600 transition hover:bg-besi-100 hover:text-besi-900 dark:hover:bg-besi-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="p-4">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-besi-200 bg-krem/50 p-3 dark:border-besi-700 dark:bg-besi-900/40">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
