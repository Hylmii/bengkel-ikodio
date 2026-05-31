import { cn } from "@repo/ui/utils";

// Komponen skeleton sederhana berbasis Tailwind animate-pulse.
// Dipakai pada loading.tsx App Router untuk memberi kerangka konten.
export function Skeleton({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded bg-besi-200/70 dark:bg-besi-800/60",
        className,
      )}
      {...rest}
    />
  );
}
