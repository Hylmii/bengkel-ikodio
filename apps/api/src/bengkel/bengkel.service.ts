import { Injectable, ForbiddenException, NotFoundException } from "@nestjs/common";
import { Prisma, StatusBengkel } from "@repo/database";
import { PrismaService } from "../prisma/prisma.service";

// Bentuk satu baris hasil query nearest-search.
// Sengaja didefinisikan eksplisit karena $queryRaw mengembalikan unknown.
export interface BarisBengkelTerdekat {
  id: string;
  nama: string;
  alamat_lengkap: string;
  provinsi: string;
  kota: string;
  spesialisasi: string;
  sertifikasi: string;
  rating_rata_rata: number;
  jumlah_ulasan: number;
  foto: string[];
  jarak_km: number;
}

@Injectable()
export class BengkelService {
  constructor(private readonly prisma: PrismaService) {}

  // Mencari bengkel aktif dalam radius tertentu dari koordinat pengguna.
  // Menggunakan PostGIS ST_DWithin (jauh lebih cepat dibanding ST_Distance + WHERE)
  // dan ST_Distance untuk menampilkan jarak aktualnya.
  // Catatan: kolom `lokasi` (geography Point 4326) ditambahkan via migrasi SQL
  // di packages/database/prisma/migrations/.../setup-postgis.sql.
  async cariTerdekat(opsi: {
    lat: number;
    lng: number;
    radiusKm?: number;
    kataKunci?: string;
    limit?: number;
  }) {
    const radiusMeter = (opsi.radiusKm ?? 5) * 1000;
    const limit = opsi.limit ?? 20;
    const polaCari = opsi.kataKunci?.trim()
      ? `%${opsi.kataKunci.trim().toLowerCase()}%`
      : null;

    // Bagian filter kata kunci disusun terpisah pakai Prisma.sql agar
    // tetap aman dari SQL injection (parameter ter-bind).
    const klausaCari = polaCari
      ? Prisma.sql`AND LOWER(b.nama) LIKE ${polaCari}`
      : Prisma.empty;

    return this.prisma.$queryRaw<BarisBengkelTerdekat[]>(Prisma.sql`
      SELECT
        b.id,
        b.nama,
        b."alamatLengkap"    AS alamat_lengkap,
        b.provinsi,
        b.kota,
        b.spesialisasi::text AS spesialisasi,
        b.sertifikasi::text  AS sertifikasi,
        b."ratingRataRata"   AS rating_rata_rata,
        b."jumlahUlasan"     AS jumlah_ulasan,
        b.foto,
        ST_Distance(
          b.lokasi,
          ST_SetSRID(ST_MakePoint(${opsi.lng}, ${opsi.lat}), 4326)::geography
        ) / 1000.0 AS jarak_km
      FROM "Bengkel" b
      WHERE b.status = 'AKTIF'
        AND ST_DWithin(
          b.lokasi,
          ST_SetSRID(ST_MakePoint(${opsi.lng}, ${opsi.lat}), 4326)::geography,
          ${radiusMeter}
        )
        ${klausaCari}
      ORDER BY jarak_km ASC
      LIMIT ${limit};
    `);
  }

  async lihatDetail(id: string) {
    return this.prisma.bengkel.findUnique({
      where: { id },
      include: {
        layanan: true,
        ulasan: {
          take: 10,
          orderBy: { dibuatPada: "desc" },
          include: { pengguna: { select: { namaLengkap: true, fotoProfil: true } } },
        },
      },
    });
  }

  // Daftar bengkel milik pengguna PEMILIK_BENGKEL.
  async daftarMilikSaya(pemilikId: string) {
    return this.prisma.bengkel.findMany({
      where: { pemilikId },
      orderBy: { dibuatPada: "desc" },
      include: { layanan: true },
    });
  }

  // Mendaftarkan bengkel baru oleh pemilik. Status awal selalu
  // MENUNGGU_VERIFIKASI; bengkel hanya muncul di pencarian publik setelah
  // disetujui ADMIN. Kolom geography `lokasi` di-set via raw SQL karena
  // Prisma belum mendukung tipe PostGIS native.
  async daftarkan(
    pemilikId: string,
    data: {
      nama: string;
      deskripsi?: string;
      alamatLengkap: string;
      provinsi: string;
      kota: string;
      kecamatan?: string;
      kodePos?: string;
      lintang: number;
      bujur: number;
      nomorTelepon: string;
      jamOperasional: Record<string, { buka: string; tutup: string }>;
      spesialisasi: Prisma.BengkelCreateInput["spesialisasi"];
      sertifikasi?: Prisma.BengkelCreateInput["sertifikasi"];
      foto?: string[];
    },
  ) {
    const bengkel = await this.prisma.bengkel.create({
      data: {
        pemilikId,
        nama: data.nama,
        deskripsi: data.deskripsi,
        alamatLengkap: data.alamatLengkap,
        provinsi: data.provinsi,
        kota: data.kota,
        kecamatan: data.kecamatan,
        kodePos: data.kodePos,
        lintang: data.lintang,
        bujur: data.bujur,
        nomorTelepon: data.nomorTelepon,
        jamOperasional: data.jamOperasional as Prisma.InputJsonValue,
        spesialisasi: data.spesialisasi,
        sertifikasi: data.sertifikasi,
        foto: data.foto ?? [],
        status: StatusBengkel.MENUNGGU_VERIFIKASI,
      },
    });

    await this.prisma.$executeRaw(Prisma.sql`
      UPDATE "Bengkel"
      SET lokasi = ST_SetSRID(ST_MakePoint(${data.bujur}, ${data.lintang}), 4326)::geography
      WHERE id = ${bengkel.id};
    `);

    return bengkel;
  }

  // Daftar bengkel yang masih menunggu verifikasi (untuk panel ADMIN).
  async daftarMenungguVerifikasi() {
    return this.prisma.bengkel.findMany({
      where: { status: StatusBengkel.MENUNGGU_VERIFIKASI },
      orderBy: { dibuatPada: "asc" },
      include: {
        pemilik: { select: { id: true, namaLengkap: true, email: true } },
      },
    });
  }

  // Ubah status bengkel oleh ADMIN. Hanya transisi terbatas yang diizinkan.
  async ubahStatusOlehAdmin(id: string, status: StatusBengkel) {
    const bengkel = await this.prisma.bengkel.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!bengkel) throw new NotFoundException("Bengkel tidak ditemukan");

    const dibolehkan: Record<StatusBengkel, StatusBengkel[]> = {
      [StatusBengkel.MENUNGGU_VERIFIKASI]: [
        StatusBengkel.AKTIF,
        StatusBengkel.DITOLAK,
      ],
      [StatusBengkel.AKTIF]: [StatusBengkel.DITANGGUHKAN],
      [StatusBengkel.DITANGGUHKAN]: [StatusBengkel.AKTIF],
      [StatusBengkel.DITOLAK]: [StatusBengkel.MENUNGGU_VERIFIKASI],
    };
    if (!dibolehkan[bengkel.status].includes(status)) {
      throw new ForbiddenException(
        `Transisi ${bengkel.status} -> ${status} tidak diperbolehkan`,
      );
    }

    return this.prisma.bengkel.update({
      where: { id },
      data: { status },
    });
  }
}
