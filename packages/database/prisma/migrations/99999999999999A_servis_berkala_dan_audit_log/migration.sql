-- AlterTable Kendaraan: tambah data servis berkala untuk pengingat
ALTER TABLE "Kendaraan"
  ADD COLUMN "kmTerakhir" INTEGER,
  ADD COLUMN "tanggalServisTerakhir" TIMESTAMP(3),
  ADD COLUMN "intervalServisBulan" INTEGER DEFAULT 6,
  ADD COLUMN "tanggalServisBerikutnya" TIMESTAMP(3),
  ADD COLUMN "pengingatTerkirim" BOOLEAN NOT NULL DEFAULT false;

-- CreateEnum AksiAudit
CREATE TYPE "AksiAudit" AS ENUM (
  'PENGGUNA_TANGGUHKAN',
  'PENGGUNA_AKTIFKAN',
  'PENGGUNA_UBAH_PERAN',
  'ULASAN_TINDAK',
  'BENGKEL_VERIFIKASI',
  'BENGKEL_TOLAK',
  'TRANSAKSI_REFUND',
  'TRANSAKSI_BATAL',
  'LAINNYA'
);

-- CreateTable AuditLog
CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL,
  "aktorId" TEXT,
  "aksi" "AksiAudit" NOT NULL,
  "entitas" TEXT NOT NULL,
  "entitasId" TEXT,
  "ringkasan" TEXT NOT NULL,
  "payloadLama" JSONB,
  "payloadBaru" JSONB,
  "alamatIp" TEXT,
  "agenPengguna" TEXT,
  "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AuditLog_aksi_dibuatPada_idx" ON "AuditLog"("aksi", "dibuatPada");
CREATE INDEX "AuditLog_entitas_entitasId_idx" ON "AuditLog"("entitas", "entitasId");
CREATE INDEX "AuditLog_aktorId_idx" ON "AuditLog"("aktorId");

ALTER TABLE "AuditLog"
  ADD CONSTRAINT "AuditLog_aktorId_fkey"
  FOREIGN KEY ("aktorId") REFERENCES "Pengguna"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
