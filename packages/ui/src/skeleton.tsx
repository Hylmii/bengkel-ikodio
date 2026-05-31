import * as React from "react";
import { cn } from "./utils";

export type PropsSkeleton = React.HTMLAttributes<HTMLDivElement>;

// Skeleton loader bergaya industrial: sudut tegas (rounded-sm = 2px) dan
// animasi pulse abu-abu besi. Komponen ini stateless, ukuran ditentukan
// lewat className (mis. "h-4 w-32") agar fleksibel di berbagai layout.
export function Skeleton({ className, ...sisa }: PropsSkeleton) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-sm bg-besi-200 dark:bg-besi-700",
        className,
      )}
      aria-hidden="true"
      {...sisa}
    />
  );
}

// Varian umum untuk paragraf placeholder.
export function SkeletonTeks({
  baris = 3,
  className,
}: {
  baris?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: baris }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("h-3", i === baris - 1 ? "w-2/3" : "w-full")}
        />
      ))}
    </div>
  );
}

// Varian umum untuk kartu daftar bengkel/sparepart.
export function SkeletonKartu({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-md border-tegas border-besi-300 bg-white p-4 dark:bg-besi-800 dark:border-besi-700",
        className,
      )}
    >
      <Skeleton className="h-32 w-full" />
      <div className="mt-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}
