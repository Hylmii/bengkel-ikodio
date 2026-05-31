import * as React from "react";
import { cn } from "./utils";

// Badge untuk status stok, sertifikasi bengkel, dll.
type VarianBadge = "tersedia" | "preorder" | "habis" | "netral" | "peringatan";

const peta: Record<VarianBadge, string> = {
  tersedia: "bg-pertamax/15 text-pertamax border-pertamax/40",
  preorder: "bg-safety/20 text-safety-gelap border-safety/60",
  habis: "bg-pertalite/15 text-pertalite border-pertalite/40",
  netral: "bg-besi-100 text-besi-800 border-besi-300",
  peringatan: "bg-karat-100 text-karat-700 border-karat-400",
};

export function Badge({
  varian = "netral",
  className,
  children,
  ...sisa
}: React.HTMLAttributes<HTMLSpanElement> & { varian?: VarianBadge }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide",
        peta[varian],
        className,
      )}
      {...sisa}
    >
      {children}
    </span>
  );
}
