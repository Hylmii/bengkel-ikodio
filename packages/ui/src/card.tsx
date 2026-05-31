import * as React from "react";
import { cn } from "./utils";

type PropsKartu = React.HTMLAttributes<HTMLDivElement> & { kuat?: boolean };

export const Kartu = React.forwardRef<HTMLDivElement, PropsKartu>(
  ({ className, kuat, ...sisa }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-md border border-besi-300 bg-white text-besi-900 dark:bg-besi-800 dark:text-krem dark:border-besi-700",
        kuat && "border-tegas border-besi-900 shadow-tegas",
        className,
      )}
      {...sisa}
    />
  ),
);
Kartu.displayName = "Kartu";

export const KartuHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...sisa }, ref) => (
  <div
    ref={ref}
    className={cn("p-4 border-b border-besi-200 dark:border-besi-700", className)}
    {...sisa}
  />
));
KartuHeader.displayName = "KartuHeader";

export const KartuJudul = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...sisa }, ref) => (
  <h3
    ref={ref}
    className={cn("font-heading text-xl uppercase tracking-wide", className)}
    {...sisa}
  />
));
KartuJudul.displayName = "KartuJudul";

export const KartuIsi = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...sisa }, ref) => (
  <div ref={ref} className={cn("p-4", className)} {...sisa} />
));
KartuIsi.displayName = "KartuIsi";

export const KartuFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...sisa }, ref) => (
  <div
    ref={ref}
    className={cn(
      "p-4 border-t border-besi-200 dark:border-besi-700 flex items-center justify-end gap-2",
      className,
    )}
    {...sisa}
  />
));
KartuFooter.displayName = "KartuFooter";
