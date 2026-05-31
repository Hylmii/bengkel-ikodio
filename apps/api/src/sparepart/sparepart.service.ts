import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export interface BarisSparepartTerdekat {
  id: string;
  nama: string;
  nomor_part: string;
  harga: string;
  stok: number;
  status_stok: string;
  keaslian: string;
  foto: string[];
  bengkel_id: string;
  bengkel_nama: string;
  bengkel_kota: string;
  jarak_km: number | null;
}

@Injectable()
export class SparepartService {
  constructor(private readonly prisma: PrismaService) {}

  // Pencarian sparepart utama. Bila pengguna mengirim posisi, kita join ke
  // tabel Bengkel dan filter pakai ST_DWithin sehingga hasilnya benar-benar
  // sparepart yang ada di sekitar pengguna. Kalau tidak ada posisi, fallback
  // ke pencarian biasa (urut berdasarkan nama bengkel).
  async cari(opsi: {
    kataKunci: string;
    lat?: number;
    lng?: number;
    radiusKm?: number;
    limit?: number;
  }) {
    const pola = `%${opsi.kataKunci.trim().toLowerCase()}%`;
    const limit = opsi.limit ?? 20;
    const punyaPosisi = typeof opsi.lat === "number" && typeof opsi.lng === "number";

    if (!punyaPosisi) {
      const hasil = await this.prisma.sparepart.findMany({
        where: {
          OR: [
            { nama: { contains: opsi.kataKunci, mode: "insensitive" } },
            { nomorPart: { contains: opsi.kataKunci, mode: "insensitive" } },
          ],
          statusStok: { not: "HABIS" },
          bengkel: { status: "AKTIF" },
        },
        take: limit,
        include: {
          bengkel: {
            select: { id: true, nama: true, kota: true, provinsi: true },
          },
        },
      });
      return hasil;
    }

    const radiusMeter = (opsi.radiusKm ?? 5) * 1000;
    return this.prisma.$queryRaw<BarisSparepartTerdekat[]>`
      SELECT
        s.id,
        s.nama,
        s."nomorPart"    AS nomor_part,
        s.harga::text    AS harga,
        s.stok,
        s."statusStok"::text AS status_stok,
        s.keaslian::text AS keaslian,
        s.foto,
        b.id   AS bengkel_id,
        b.nama AS bengkel_nama,
        b.kota AS bengkel_kota,
        ST_Distance(
          b.lokasi,
          ST_SetSRID(ST_MakePoint(${opsi.lng}, ${opsi.lat}), 4326)::geography
        ) / 1000.0 AS jarak_km
      FROM "Sparepart" s
      JOIN "Bengkel" b ON b.id = s."bengkelId"
      WHERE b.status = 'AKTIF'
        AND s."statusStok" <> 'HABIS'
        AND (LOWER(s.nama) LIKE ${pola} OR LOWER(s."nomorPart") LIKE ${pola})
        AND ST_DWithin(
          b.lokasi,
          ST_SetSRID(ST_MakePoint(${opsi.lng}, ${opsi.lat}), 4326)::geography,
          ${radiusMeter}
        )
      ORDER BY jarak_km ASC, s.harga ASC
      LIMIT ${limit};
    `;
  }
}
