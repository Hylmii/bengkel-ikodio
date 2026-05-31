import type { Koordinat } from "@repo/types";

// Radius bumi rata-rata dalam kilometer.
const RADIUS_BUMI_KM = 6371;

function keRadian(derajat: number): number {
  return (derajat * Math.PI) / 180;
}

/**
 * Hitung jarak antara dua koordinat geografis menggunakan formula Haversine.
 * Hasil dalam kilometer, akurat untuk jarak < 1000 km (cukup untuk skala kota).
 *
 * Dipakai saat hasil query dari database belum diurutkan ulang di sisi server
 * atau saat menampilkan jarak ke pengguna di frontend.
 */
export function hitungJarakKm(dari: Koordinat, ke: Koordinat): number {
  const deltaLintang = keRadian(ke.lintang - dari.lintang);
  const deltaBujur = keRadian(ke.bujur - dari.bujur);

  const a =
    Math.sin(deltaLintang / 2) ** 2 +
    Math.cos(keRadian(dari.lintang)) *
      Math.cos(keRadian(ke.lintang)) *
      Math.sin(deltaBujur / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return RADIUS_BUMI_KM * c;
}

/**
 * Format jarak ke string yang ramah dibaca pengguna.
 * - < 1 km ditampilkan dalam meter
 * - >= 1 km ditampilkan dengan 1 angka desimal
 */
export function formatJarak(jarakKm: number): string {
  if (jarakKm < 1) {
    return `${Math.round(jarakKm * 1000)} m`;
  }
  return `${jarakKm.toFixed(1)} km`;
}
