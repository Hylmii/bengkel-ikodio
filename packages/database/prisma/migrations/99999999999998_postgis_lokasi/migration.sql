-- Migrasi manual: kolom geography untuk model Lokasi.
--
-- Mengikuti pola yang sama dengan migrasi postgis_setup pada tabel Bengkel.
-- Kolom `titik` selalu disinkronkan dari `lintang`/`bujur` lewat trigger
-- karena Prisma hanya mengetahui tipe Float, bukan geography.

ALTER TABLE "Lokasi"
  ADD COLUMN IF NOT EXISTS titik geography(Point, 4326);

UPDATE "Lokasi"
SET titik = ST_SetSRID(ST_MakePoint(bujur, lintang), 4326)::geography
WHERE titik IS NULL;

CREATE INDEX IF NOT EXISTS lokasi_titik_gix
  ON "Lokasi"
  USING GIST (titik);

CREATE OR REPLACE FUNCTION sinkron_titik_lokasi()
RETURNS TRIGGER AS $$
BEGIN
  NEW.titik := ST_SetSRID(ST_MakePoint(NEW.bujur, NEW.lintang), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sinkron_titik_lokasi ON "Lokasi";
CREATE TRIGGER trg_sinkron_titik_lokasi
  BEFORE INSERT OR UPDATE OF lintang, bujur ON "Lokasi"
  FOR EACH ROW
  EXECUTE FUNCTION sinkron_titik_lokasi();
