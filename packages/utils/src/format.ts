/**
 * Format angka menjadi format Rupiah Indonesia.
 * Contoh: 1500000 -> "Rp 1.500.000"
 */
export function formatRupiah(jumlah: number | string): string {
  const angka = typeof jumlah === "string" ? Number(jumlah) : jumlah;
  if (!Number.isFinite(angka)) return "Rp 0";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(angka);
}

/**
 * Normalisasi nomor handphone Indonesia ke format internasional (+62).
 * Menerima input "08xxx", "8xxx", "+628xxx", atau "628xxx".
 */
export function normalisasiNomorHp(input: string): string {
  const bersih = input.replace(/[^0-9]/g, "");
  if (bersih.startsWith("0")) return `+62${bersih.slice(1)}`;
  if (bersih.startsWith("62")) return `+${bersih}`;
  if (bersih.startsWith("8")) return `+62${bersih}`;
  return bersih;
}

/**
 * Slugify nama bengkel / part untuk URL.
 * Contoh: "Bengkel Pak Budi" -> "bengkel-pak-budi"
 */
export function buatSlug(teks: string): string {
  return teks
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
