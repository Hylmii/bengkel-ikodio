-- Migrasi tambahan untuk fitur moderasi lanjutan:
-- 1. Kolom statusAktif & alasanNonaktif di Pengguna (suspend akun).
-- 2. Kolom balasan & balasanPada di Ulasan (balasan pemilik bengkel).
-- 3. Tabel LaporanUlasan untuk pelaporan ulasan tidak pantas oleh pengguna.

-- Pengguna: suspend akun
ALTER TABLE "Pengguna"
  ADD COLUMN IF NOT EXISTS "statusAktif" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "alasanNonaktif" TEXT;

-- Ulasan: balasan pemilik bengkel
ALTER TABLE "Ulasan"
  ADD COLUMN IF NOT EXISTS "balasan" TEXT,
  ADD COLUMN IF NOT EXISTS "balasanPada" TIMESTAMP(3);

-- Enum status laporan ulasan
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'StatusLaporanUlasan') THEN
    CREATE TYPE "StatusLaporanUlasan" AS ENUM ('MENUNGGU', 'DITINJAU', 'DITOLAK', 'DITINDAK');
  END IF;
END$$;

-- Tabel laporan ulasan
CREATE TABLE IF NOT EXISTS "LaporanUlasan" (
  "id"             TEXT PRIMARY KEY,
  "ulasanId"       TEXT NOT NULL,
  "pelaporId"      TEXT NOT NULL,
  "alasan"         TEXT NOT NULL,
  "status"         "StatusLaporanUlasan" NOT NULL DEFAULT 'MENUNGGU',
  "catatanAdmin"   TEXT,
  "dibuatPada"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "diperbaruiPada" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LaporanUlasan_ulasanId_fkey"
    FOREIGN KEY ("ulasanId") REFERENCES "Ulasan"("id") ON DELETE CASCADE,
  CONSTRAINT "LaporanUlasan_pelaporId_fkey"
    FOREIGN KEY ("pelaporId") REFERENCES "Pengguna"("id") ON DELETE RESTRICT
);

CREATE UNIQUE INDEX IF NOT EXISTS "LaporanUlasan_ulasanId_pelaporId_key"
  ON "LaporanUlasan" ("ulasanId", "pelaporId");
CREATE INDEX IF NOT EXISTS "LaporanUlasan_status_idx"
  ON "LaporanUlasan" ("status");
