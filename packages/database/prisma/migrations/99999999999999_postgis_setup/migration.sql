-- Migrasi manual: aktifkan PostGIS dan tambahkan kolom geografis pada Bengkel.
--
-- Prisma 6 belum punya native type untuk geography PostGIS, jadi kolom
-- `lokasi` ditambahkan di sini. Trigger di bawah memastikan kolom geografis
-- selalu sinkron dengan kolom `lintang` & `bujur` yang dikelola lewat Prisma.
--
-- Jalankan SETELAH `prisma migrate deploy` pertama kali, atau gunakan ini
-- sebagai migrasi baseline tambahan di pipeline CI/CD.

CREATE EXTENSION IF NOT EXISTS postgis;

ALTER TABLE "Bengkel"
  ADD COLUMN IF NOT EXISTS lokasi geography(Point, 4326);

-- Backfill untuk baris yang sudah ada (kalau ada).
UPDATE "Bengkel"
SET lokasi = ST_SetSRID(ST_MakePoint(bujur, lintang), 4326)::geography
WHERE lokasi IS NULL;

-- Index GIST agar query ST_DWithin tetap cepat saat data tumbuh.
CREATE INDEX IF NOT EXISTS bengkel_lokasi_gix
  ON "Bengkel"
  USING GIST (lokasi);

-- Trigger untuk menjaga konsistensi kolom lokasi setiap kali lintang/bujur
-- diubah dari Prisma (yang hanya tahu Float, tidak tahu geography).
CREATE OR REPLACE FUNCTION sinkron_lokasi_bengkel()
RETURNS TRIGGER AS $$
BEGIN
  NEW.lokasi := ST_SetSRID(ST_MakePoint(NEW.bujur, NEW.lintang), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sinkron_lokasi_bengkel ON "Bengkel";
CREATE TRIGGER trg_sinkron_lokasi_bengkel
  BEFORE INSERT OR UPDATE OF lintang, bujur ON "Bengkel"
  FOR EACH ROW
  EXECUTE FUNCTION sinkron_lokasi_bengkel();
