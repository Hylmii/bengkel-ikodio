import { z } from "zod";

// Skema koordinat geografis (WGS84).
// Dipakai oleh fitur pencarian sparepart dan bengkel terdekat.
export const skemaKoordinat = z.object({
  lintang: z.number().min(-90).max(90),
  bujur: z.number().min(-180).max(180),
});

export type Koordinat = z.infer<typeof skemaKoordinat>;

// Radius pencarian yang tersedia di UI (kilometer).
export const RADIUS_PENCARIAN = [1, 5, 10, 25] as const;
export type RadiusPencarian = (typeof RADIUS_PENCARIAN)[number];

export const skemaPencarianTerdekat = z.object({
  posisi: skemaKoordinat,
  radiusKm: z.number().positive().max(100),
  kataKunci: z.string().trim().optional(),
});

export type PencarianTerdekat = z.infer<typeof skemaPencarianTerdekat>;
