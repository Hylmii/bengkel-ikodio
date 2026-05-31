"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const gayaTombol = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded font-semibold uppercase tracking-wide transition-all disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-karat-600 focus-visible:ring-offset-2",
  {
    variants: {
      // Penamaan utama mengikuti konvensi proyek (Indonesia).
      // Alias primary/secondary/danger/ghost disediakan agar kompatibel
      // dengan kebiasaan internasional bila dibutuhkan saat integrasi
      // dengan library eksternal atau dokumentasi storybook.
      varian: {
        utama:
          "bg-karat-600 text-krem border-tegas border-besi-900 shadow-tegas-sm hover:bg-karat-700 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        sekunder:
          "bg-besi-800 text-krem border-tegas border-besi-900 shadow-tegas-sm hover:bg-besi-700 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        garis:
          "bg-transparent text-besi-900 border-tegas border-besi-900 hover:bg-besi-900 hover:text-krem",
        bahaya:
          "bg-pertalite text-white border-tegas border-besi-900 shadow-tegas-sm hover:bg-red-700 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        halus: "bg-transparent text-besi-800 hover:bg-besi-100",
        primary:
          "bg-karat-600 text-krem border-tegas border-besi-900 shadow-tegas-sm hover:bg-karat-700 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        secondary:
          "bg-besi-800 text-krem border-tegas border-besi-900 shadow-tegas-sm hover:bg-besi-700 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        danger:
          "bg-pertalite text-white border-tegas border-besi-900 shadow-tegas-sm hover:bg-red-700 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        ghost: "bg-transparent text-besi-800 hover:bg-besi-100",
      },
      ukuran: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        ikon: "h-10 w-10",
      },
    },
    defaultVariants: { varian: "utama", ukuran: "md" },
  },
);

export interface PropsTombol
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof gayaTombol> {
  sedangMemuat?: boolean;
}

export const Tombol = React.forwardRef<HTMLButtonElement, PropsTombol>(
  ({ className, varian, ukuran, sedangMemuat, disabled, children, ...sisa }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(gayaTombol({ varian, ukuran }), className)}
        disabled={disabled || sedangMemuat}
        {...sisa}
      >
        {sedangMemuat ? "Memproses..." : children}
      </button>
    );
  },
);
Tombol.displayName = "Tombol";

export { Tombol as Button };
