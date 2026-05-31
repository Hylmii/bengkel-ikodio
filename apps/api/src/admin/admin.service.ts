import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma, PeranPengguna } from "@repo/database";

import { PrismaService } from "../prisma/prisma.service";
import { UlasanService } from "../ulasan/ulasan.service";
import { AuditLogService } from "../audit-log/audit-log.service";

interface ParamDaftarPengguna {
  peran?: PeranPengguna;
  q?: string;
  halaman?: number;
  perHalaman?: number;
}

interface ParamDaftarUlasan {
  q?: string;
  ratingMaks?: number;
  halaman?: number;
  perHalaman?: number;
}

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ulasanService: UlasanService,
    private readonly auditLog: AuditLogService,
  ) {}

  async ringkasan() {
    const [
      totalPengguna,
      totalPelanggan,
      totalPemilik,
      totalMekanikAkun,
      totalBengkel,
      bengkelAktif,
      bengkelMenunggu,
      totalBooking,
      bookingHariIni,
      totalTransaksiDibayar,
    ] = await this.prisma.$transaction([
      this.prisma.pengguna.count(),
      this.prisma.pengguna.count({ where: { peran: "PELANGGAN" } }),
      this.prisma.pengguna.count({ where: { peran: "PEMILIK_BENGKEL" } }),
      this.prisma.pengguna.count({ where: { peran: "MEKANIK" } }),
      this.prisma.bengkel.count(),
      this.prisma.bengkel.count({ where: { status: "AKTIF" } }),
      this.prisma.bengkel.count({ where: { status: "MENUNGGU_VERIFIKASI" } }),
      this.prisma.booking.count(),
      this.prisma.booking.count({
        where: {
          dibuatPada: {
            gte: awalHariIni(),
          },
        },
      }),
      this.prisma.transaksi.count({ where: { status: "DIBAYAR" } }),
    ]);

    return {
      pengguna: {
        total: totalPengguna,
        pelanggan: totalPelanggan,
        pemilikBengkel: totalPemilik,
        mekanik: totalMekanikAkun,
      },
      bengkel: {
        total: totalBengkel,
        aktif: bengkelAktif,
        menunggu: bengkelMenunggu,
      },
      booking: {
        total: totalBooking,
        hariIni: bookingHariIni,
      },
      transaksi: {
        dibayar: totalTransaksiDibayar,
      },
    };
  }

  async daftarPengguna(params: ParamDaftarPengguna) {
    const halaman = params.halaman && params.halaman > 0 ? params.halaman : 1;
    const perHalaman =
      params.perHalaman && params.perHalaman > 0 ? params.perHalaman : 20;

    const where: Prisma.PenggunaWhereInput = {};
    if (params.peran) {
      where.peran = params.peran;
    }
    if (params.q?.trim()) {
      const q = params.q.trim();
      where.OR = [
        { email: { contains: q, mode: "insensitive" } },
        { namaLengkap: { contains: q, mode: "insensitive" } },
        { nomorHp: { contains: q, mode: "insensitive" } },
      ];
    }

    const [total, data] = await this.prisma.$transaction([
      this.prisma.pengguna.count({ where }),
      this.prisma.pengguna.findMany({
        where,
        orderBy: { dibuatPada: "desc" },
        skip: (halaman - 1) * perHalaman,
        take: perHalaman,
        select: {
          id: true,
          email: true,
          nomorHp: true,
          namaLengkap: true,
          peran: true,
          emailTerverifikasi: true,
          dibuatPada: true,
          _count: {
            select: {
              kendaraan: true,
              booking: true,
              bengkel: true,
            },
          },
        },
      }),
    ]);

    return {
      data,
      halaman,
      perHalaman,
      total,
      totalHalaman: Math.max(1, Math.ceil(total / perHalaman)),
    };
  }

  async ubahPeran(idAdmin: string, idPengguna: string, peranBaru: PeranPengguna) {
    if (idAdmin === idPengguna) {
      throw new BadRequestException(
        "Tidak dapat mengubah peran akun sendiri.",
      );
    }
    const pengguna = await this.prisma.pengguna.findUnique({
      where: { id: idPengguna },
      select: { id: true, peran: true },
    });
    if (!pengguna) {
      throw new NotFoundException("Pengguna tidak ditemukan.");
    }
    if (pengguna.peran === peranBaru) {
      return this.prisma.pengguna.findUnique({
        where: { id: idPengguna },
        select: penggunaSelect(),
      });
    }
    const hasil = await this.prisma.pengguna.update({
      where: { id: idPengguna },
      data: { peran: peranBaru },
      select: penggunaSelect(),
    });
    await this.auditLog.catat({
      aktorId: idAdmin,
      aksi: "PENGGUNA_UBAH_PERAN",
      entitas: "Pengguna",
      entitasId: idPengguna,
      ringkasan: `Mengubah peran ${pengguna.peran} menjadi ${peranBaru}.`,
      payloadLama: { peran: pengguna.peran },
      payloadBaru: { peran: peranBaru },
    });
    return hasil;
  }

  async daftarUlasan(params: ParamDaftarUlasan) {
    const halaman = params.halaman && params.halaman > 0 ? params.halaman : 1;
    const perHalaman =
      params.perHalaman && params.perHalaman > 0 ? params.perHalaman : 20;

    const where: Prisma.UlasanWhereInput = {};
    if (
      params.ratingMaks !== undefined &&
      Number.isFinite(params.ratingMaks)
    ) {
      where.rating = { lte: params.ratingMaks };
    }
    if (params.q?.trim()) {
      const q = params.q.trim();
      where.OR = [
        { komentar: { contains: q, mode: "insensitive" } },
        { bengkel: { nama: { contains: q, mode: "insensitive" } } },
        { pengguna: { namaLengkap: { contains: q, mode: "insensitive" } } },
      ];
    }

    const [total, data] = await this.prisma.$transaction([
      this.prisma.ulasan.count({ where }),
      this.prisma.ulasan.findMany({
        where,
        orderBy: { dibuatPada: "desc" },
        skip: (halaman - 1) * perHalaman,
        take: perHalaman,
        select: {
          id: true,
          rating: true,
          komentar: true,
          dibuatPada: true,
          bengkel: { select: { id: true, nama: true, kota: true } },
          pengguna: { select: { id: true, namaLengkap: true } },
        },
      }),
    ]);

    return {
      data,
      halaman,
      perHalaman,
      total,
      totalHalaman: Math.max(1, Math.ceil(total / perHalaman)),
    };
  }

  async hapusUlasan(idAdmin: string, idUlasan: string) {
    return this.ulasanService.hapus(
      { id: idAdmin, peran: "ADMIN" },
      idUlasan,
    );
  }

  async ubahStatusAktif(
    idAdmin: string,
    idPengguna: string,
    aktif: boolean,
    alasan?: string,
  ) {
    if (idAdmin === idPengguna) {
      throw new BadRequestException(
        "Tidak dapat menonaktifkan akun sendiri.",
      );
    }
    const pengguna = await this.prisma.pengguna.findUnique({
      where: { id: idPengguna },
      select: { id: true, peran: true, statusAktif: true },
    });
    if (!pengguna) {
      throw new NotFoundException("Pengguna tidak ditemukan.");
    }
    // Cegah admin lain menonaktifkan akun sesama ADMIN agar tidak terjadi
    // skenario lock-out total. Bila perlu, harus lewat akses database langsung.
    if (!aktif && pengguna.peran === "ADMIN") {
      throw new BadRequestException(
        "Akun admin tidak dapat dinonaktifkan melalui dashboard.",
      );
    }
    const hasil = await this.prisma.pengguna.update({
      where: { id: idPengguna },
      data: {
        statusAktif: aktif,
        alasanNonaktif: aktif ? null : (alasan?.trim() || null),
      },
      select: {
        ...penggunaSelect(),
        statusAktif: true,
        alasanNonaktif: true,
      },
    });
    await this.auditLog.catat({
      aktorId: idAdmin,
      aksi: aktif ? "PENGGUNA_AKTIFKAN" : "PENGGUNA_TANGGUHKAN",
      entitas: "Pengguna",
      entitasId: idPengguna,
      ringkasan: ringkasanStatusAktif(aktif, alasan),
      payloadLama: { statusAktif: pengguna.statusAktif },
      payloadBaru: { statusAktif: aktif, alasanNonaktif: alasan ?? null },
    });
    return hasil;
  }

  // ---------- Kategori Sparepart (master data) ----------

  async daftarKategori() {
    return this.prisma.kategoriPart.findMany({
      orderBy: [{ urutan: "asc" }, { nama: "asc" }],
      include: {
        _count: { select: { sparepart: true, anak: true } },
        parent: { select: { id: true, nama: true } },
      },
    });
  }

  async buatKategori(input: {
    nama: string;
    slug?: string;
    ikon?: string;
    parentId?: string | null;
    urutan?: number;
  }) {
    const slug = (input.slug || slugFromNama(input.nama)).toLowerCase();
    const sudahAda = await this.prisma.kategoriPart.findFirst({
      where: { OR: [{ nama: input.nama }, { slug }] },
      select: { id: true },
    });
    if (sudahAda) {
      throw new BadRequestException("Kategori dengan nama atau slug serupa sudah ada.");
    }
    return this.prisma.kategoriPart.create({
      data: {
        nama: input.nama.trim(),
        slug,
        ikon: input.ikon?.trim() || null,
        parentId: input.parentId || null,
        urutan: input.urutan ?? 0,
      },
    });
  }

  async ubahKategori(id: string, input: {
    nama?: string;
    slug?: string;
    ikon?: string | null;
    parentId?: string | null;
    urutan?: number;
  }) {
    const ada = await this.prisma.kategoriPart.findUnique({ where: { id } });
    if (!ada) throw new NotFoundException("Kategori tidak ditemukan.");
    if (input.parentId && input.parentId === id) {
      throw new BadRequestException("Kategori tidak boleh menjadi parent dirinya sendiri.");
    }
    return this.prisma.kategoriPart.update({
      where: { id },
      data: {
        nama: input.nama?.trim(),
        slug: input.slug?.toLowerCase().trim(),
        ikon: input.ikon === undefined ? undefined : (input.ikon || null),
        parentId: input.parentId === undefined ? undefined : (input.parentId || null),
        urutan: input.urutan,
      },
    });
  }

  async hapusKategori(id: string) {
    const ada = await this.prisma.kategoriPart.findUnique({
      where: { id },
      include: { _count: { select: { sparepart: true, anak: true } } },
    });
    if (!ada) throw new NotFoundException("Kategori tidak ditemukan.");
    if (ada._count.sparepart > 0 || ada._count.anak > 0) {
      throw new BadRequestException(
        "Kategori masih dipakai sparepart atau memiliki sub-kategori.",
      );
    }
    await this.prisma.kategoriPart.delete({ where: { id } });
    return { sukses: true };
  }

  // ---------- Laporan Ulasan ----------

  async daftarLaporanUlasan(params: {
    status?: "MENUNGGU" | "DITINJAU" | "DITOLAK" | "DITINDAK";
    halaman?: number;
    perHalaman?: number;
  }) {
    const halaman = params.halaman && params.halaman > 0 ? params.halaman : 1;
    const perHalaman =
      params.perHalaman && params.perHalaman > 0 ? params.perHalaman : 20;
    const where: Prisma.LaporanUlasanWhereInput = {};
    if (params.status) where.status = params.status;

    const [total, data] = await this.prisma.$transaction([
      this.prisma.laporanUlasan.count({ where }),
      this.prisma.laporanUlasan.findMany({
        where,
        orderBy: { dibuatPada: "desc" },
        skip: (halaman - 1) * perHalaman,
        take: perHalaman,
        include: {
          pelapor: { select: { id: true, namaLengkap: true, email: true } },
          ulasan: {
            select: {
              id: true,
              rating: true,
              komentar: true,
              dibuatPada: true,
              pengguna: { select: { id: true, namaLengkap: true } },
              bengkel: { select: { id: true, nama: true } },
            },
          },
        },
      }),
    ]);
    return {
      data,
      halaman,
      perHalaman,
      total,
      totalHalaman: Math.max(1, Math.ceil(total / perHalaman)),
    };
  }

  async tindakLaporanUlasan(
    idAdmin: string,
    idLaporan: string,
    tindakan: "TOLAK" | "HAPUS_ULASAN",
    catatan?: string,
  ) {
    const laporan = await this.prisma.laporanUlasan.findUnique({
      where: { id: idLaporan },
      select: { id: true, ulasanId: true, status: true },
    });
    if (!laporan) throw new NotFoundException("Laporan tidak ditemukan.");
    if (laporan.status !== "MENUNGGU" && laporan.status !== "DITINJAU") {
      throw new BadRequestException("Laporan sudah ditangani sebelumnya.");
    }

    if (tindakan === "HAPUS_ULASAN") {
      // Hapus ulasan dan semua laporan terkait otomatis ikut terhapus karena cascade,
      // jadi panggilan ini akan menghapus laporan ini juga. Kembalikan ringkasan.
      await this.ulasanService.hapus(
        { id: idAdmin, peran: "ADMIN" },
        laporan.ulasanId,
      );
      await this.auditLog.catat({
        aktorId: idAdmin,
        aksi: "ULASAN_TINDAK",
        entitas: "Ulasan",
        entitasId: laporan.ulasanId,
        ringkasan: `Menghapus ulasan terlapor.${catatan ? " Catatan: " + catatan : ""}`,
      });
      return { sukses: true, tindakan, ulasanId: laporan.ulasanId };
    }

    const hasil = await this.prisma.laporanUlasan.update({
      where: { id: idLaporan },
      data: {
        status: "DITOLAK",
        catatanAdmin: catatan?.trim() || null,
      },
    });
    await this.auditLog.catat({
      aktorId: idAdmin,
      aksi: "ULASAN_TINDAK",
      entitas: "LaporanUlasan",
      entitasId: idLaporan,
      ringkasan: `Menolak laporan ulasan.${catatan ? " Catatan: " + catatan : ""}`,
    });
    return hasil;
  }

  // ---------- Refund Transaksi ----------

  async refundTransaksi(idAdmin: string, id: string, catatan?: string) {
    const trx = await this.prisma.transaksi.findUnique({
      where: { id },
      select: { id: true, status: true, nomorInvoice: true, booking: { select: { penggunaId: true } } },
    });
    if (!trx) throw new NotFoundException("Transaksi tidak ditemukan.");
    if (trx.status !== "DIBAYAR") {
      throw new BadRequestException("Hanya transaksi DIBAYAR yang dapat direfund.");
    }
    const diperbarui = await this.prisma.transaksi.update({
      where: { id },
      data: { status: "REFUND" },
    });
    // Notifikasi pelanggan agar tahu refund sedang diproses oleh admin.
    try {
      await this.prisma.notifikasi.create({
        data: {
          penggunaId: trx.booking.penggunaId,
          jenis: "PEMBAYARAN",
          judul: "Refund disetujui",
          isi: `Invoice ${trx.nomorInvoice} telah direfund oleh admin.${catatan ? " Catatan: " + catatan : ""}`,
          link: `/akun/transaksi/${trx.id}`,
        },
      });
    } catch {
      // Notifikasi best-effort, kegagalan tidak boleh memutus refund.
    }
    await this.auditLog.catat({
      aktorId: idAdmin,
      aksi: "TRANSAKSI_REFUND",
      entitas: "Transaksi",
      entitasId: trx.id,
      ringkasan: `Refund invoice ${trx.nomorInvoice}.${catatan ? " Catatan: " + catatan : ""}`,
      payloadLama: { status: "DIBAYAR" },
      payloadBaru: { status: "REFUND" },
    });
    return diperbarui;
  }

  // ---------- Audit Log ----------

  daftarAuditLog(params: Parameters<AuditLogService["daftar"]>[0]) {
    return this.auditLog.daftar(params);
  }
}

function awalHariIni(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function ringkasanStatusAktif(aktif: boolean, alasan?: string): string {
  if (aktif) return "Mengaktifkan kembali akun pengguna.";
  const tambahan = alasan ? ` Alasan: ${alasan}` : "";
  return `Menonaktifkan akun pengguna.${tambahan}`;
}

function penggunaSelect() {
  return {
    id: true,
    email: true,
    nomorHp: true,
    namaLengkap: true,
    peran: true,
    emailTerverifikasi: true,
    statusAktif: true,
    alasanNonaktif: true,
    dibuatPada: true,
  } as const;
}

function slugFromNama(nama: string) {
  return nama
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
