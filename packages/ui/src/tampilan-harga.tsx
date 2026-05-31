import { formatRupiah } from "@repo/utils";
import { cn } from "./utils";

// Komponen kecil untuk menampilkan harga part secara konsisten di seluruh
// aplikasi (web, dashboard, admin). Ukuran "besar" dipakai di halaman detail.
export function TampilanHarga({
  jumlah,
  hargaCoret,
  ukuran = "sedang",
  className,
}: {
  jumlah: number | string;
  hargaCoret?: number | string;
  ukuran?: "kecil" | "sedang" | "besar";
  className?: string;
}) {
  const kelasUtama =
    ukuran === "besar"
      ? "text-3xl font-heading"
      : ukuran === "kecil"
        ? "text-sm font-semibold"
        : "text-lg font-bold";

  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span className={cn(kelasUtama, "text-karat-700")}>{formatRupiah(jumlah)}</span>
      {hargaCoret !== undefined && (
        <span className="text-xs text-besi-400 line-through">
          {formatRupiah(hargaCoret)}
        </span>
      )}
    </div>
  );
}
