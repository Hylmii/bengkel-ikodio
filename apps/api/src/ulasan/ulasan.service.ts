import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { JenisNotifikasi, StatusBooking } from "@repo/database";

import { PrismaService } from "../prisma/prisma.service";
import { NotifikasiService } from "../notifikasi/notifikasi.service";
import { DtoBuatUlasan } from "./dto";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

@Injectable()
export class UlasanService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifikasi: NotifikasiService,
  ) {}

  // Tulis ulasan: hanya pelanggan yang pernah punya booking SELESAI di bengkel
  // bersangkutan. Pakai upsert agar 1 pengguna hanya memiliki 1 ulasan per bengkel
  // (lihat @@unique([penggunaId, bengkelId]) di schema).
  async buat(pengguna: KontekPengguna, dto: DtoBuatUlasan) {
    const bengkel = await this.prisma.bengkel.findUnique({
      where: { id: dto.bengkelId },
      select: { id: true, nama: true, pemilikId: true },
    });
    if (!bengkel) throw new NotFoundException("Bengkel tidak ditemukan");

    const bookingSelesai = await this.prisma.booking.findFirst({
      where: {
        penggunaId: pengguna.id,
        bengkelId: dto.bengkelId,
        status: StatusBooking.SELESAI,
      },
      select: { id: true },
    });
    if (!bookingSelesai) {
      throw new ForbiddenException(
        "Anda hanya dapat memberi ulasan untuk bengkel yang servisnya telah selesai",
      );
    }

    const ulasan = await this.prisma.ulasan.upsert({
      where: {
        penggunaId_bengkelId: {
          penggunaId: pengguna.id,
          bengkelId: dto.bengkelId,
        },
      },
      create: {
        penggunaId: pengguna.id,
        bengkelId: dto.bengkelId,
        rating: dto.rating,
        komentar: dto.komentar,
        fotoBukti: dto.fotoBukti ?? [],
      },
      update: {
        rating: dto.rating,
        komentar: dto.komentar,
        fotoBukti: dto.fotoBukti ?? [],
      },
    });

    await this.hitungUlangRatingBengkel(dto.bengkelId);

    // Beritahu pemilik bengkel agar bisa merespons ulasan.
    if (bengkel.pemilikId) {
      await this.notifikasi.kirim({
        penggunaId: bengkel.pemilikId,
        jenis: JenisNotifikasi.ULASAN,
        judul: `Ulasan baru ${dto.rating} bintang`,
        isi: `Ada ulasan baru untuk ${bengkel.nama}.`,
        link: `/mitra/ulasan`,
      });
    }

    return ulasan;
  }

  async daftarPerBengkel(bengkelId: string, limit = 20) {
    return this.prisma.ulasan.findMany({
      where: { bengkelId },
      orderBy: { dibuatPada: "desc" },
      take: limit,
      include: {
        pengguna: {
          select: { id: true, namaLengkap: true, fotoProfil: true },
        },
      },
    });
  }

  async daftarMilikSaya(penggunaId: string) {
    return this.prisma.ulasan.findMany({
      where: { penggunaId },
      orderBy: { dibuatPada: "desc" },
      include: {
        bengkel: { select: { id: true, nama: true, kota: true } },
      },
    });
  }

  async hapus(pengguna: KontekPengguna, id: string) {
    const ulasan = await this.prisma.ulasan.findUnique({
      where: { id },
      select: { id: true, penggunaId: true, bengkelId: true },
    });
    if (!ulasan) throw new NotFoundException("Ulasan tidak ditemukan");
    if (ulasan.penggunaId !== pengguna.id && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Bukan ulasan Anda");
    }
    await this.prisma.ulasan.delete({ where: { id } });
    await this.hitungUlangRatingBengkel(ulasan.bengkelId);
    return { sukses: true };
  }

  // Pemilik bengkel membalas ulasan pelanggannya. Hanya pemilik bengkel terkait
  // yang berhak. Balasan menimpa balasan sebelumnya bila ada.
  async balas(pengguna: KontekPengguna, idUlasan: string, isi: string) {
    if (pengguna.peran !== "PEMILIK_BENGKEL" && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException(
        "Hanya pemilik bengkel yang dapat membalas ulasan.",
      );
    }
    const ulasan = await this.prisma.ulasan.findUnique({
      where: { id: idUlasan },
      select: {
        id: true,
        penggunaId: true,
        bengkelId: true,
        bengkel: { select: { nama: true, pemilikId: true } },
      },
    });
    if (!ulasan) throw new NotFoundException("Ulasan tidak ditemukan.");
    if (
      pengguna.peran === "PEMILIK_BENGKEL" &&
      ulasan.bengkel.pemilikId !== pengguna.id
    ) {
      throw new ForbiddenException("Bukan bengkel Anda.");
    }
    const teks = isi.trim();
    if (teks.length === 0) {
      throw new BadRequestException("Balasan tidak boleh kosong.");
    }
    const diperbarui = await this.prisma.ulasan.update({
      where: { id: idUlasan },
      data: { balasan: teks, balasanPada: new Date() },
    });
    // Beri tahu pelanggan bahwa pemilik bengkel sudah membalas ulasannya.
    await this.notifikasi.kirim({
      penggunaId: ulasan.penggunaId,
      jenis: JenisNotifikasi.ULASAN,
      judul: "Bengkel membalas ulasan Anda",
      isi: `${ulasan.bengkel.nama} telah membalas ulasan Anda.`,
      link: `/bengkel/${ulasan.bengkelId}`,
    });
    return diperbarui;
  }

  // Pelanggan/pengguna lain melaporkan ulasan yang dianggap melanggar.
  // Upsert pada (ulasanId, pelaporId) agar tiap pengguna hanya bisa melapor
  // sekali per ulasan.
  async lapor(pengguna: KontekPengguna, idUlasan: string, alasan: string) {
    const teks = alasan.trim();
    if (teks.length < 5) {
      throw new BadRequestException(
        "Alasan laporan minimal 5 karakter.",
      );
    }
    const ulasan = await this.prisma.ulasan.findUnique({
      where: { id: idUlasan },
      select: { id: true, penggunaId: true },
    });
    if (!ulasan) throw new NotFoundException("Ulasan tidak ditemukan.");
    if (ulasan.penggunaId === pengguna.id) {
      throw new BadRequestException(
        "Anda tidak dapat melaporkan ulasan sendiri.",
      );
    }
    return this.prisma.laporanUlasan.upsert({
      where: {
        ulasanId_pelaporId: { ulasanId: idUlasan, pelaporId: pengguna.id },
      },
      create: {
        ulasanId: idUlasan,
        pelaporId: pengguna.id,
        alasan: teks,
      },
      update: { alasan: teks, status: "MENUNGGU" },
    });
  }

  // Pemilik bengkel: daftar ulasan untuk bengkel yang dia miliki.
  async daftarUntukPemilik(pengguna: KontekPengguna, bengkelId?: string) {
    if (pengguna.peran !== "PEMILIK_BENGKEL" && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Akses ditolak.");
    }
    const where: { bengkelId?: string; bengkel?: { pemilikId: string } } = {};
    if (bengkelId) where.bengkelId = bengkelId;
    if (pengguna.peran === "PEMILIK_BENGKEL") {
      where.bengkel = { pemilikId: pengguna.id };
    }
    return this.prisma.ulasan.findMany({
      where,
      orderBy: { dibuatPada: "desc" },
      include: {
        pengguna: { select: { id: true, namaLengkap: true, fotoProfil: true } },
        bengkel: { select: { id: true, nama: true } },
      },
    });
  }

  // Hitung ulang rata-rata rating dan jumlah ulasan dari basis data
  // agar nilai selalu konsisten dengan tabel Ulasan (tidak ada drift).
  private async hitungUlangRatingBengkel(bengkelId: string) {
    const agregat = await this.prisma.ulasan.aggregate({
      where: { bengkelId },
      _avg: { rating: true },
      _count: { _all: true },
    });
    const rataRata = agregat._avg.rating ?? 0;
    const jumlah = agregat._count._all;
    if (!Number.isFinite(rataRata)) {
      throw new BadRequestException("Gagal menghitung rating");
    }
    await this.prisma.bengkel.update({
      where: { id: bengkelId },
      data: {
        ratingRataRata: Math.round(rataRata * 10) / 10,
        jumlahUlasan: jumlah,
      },
    });
  }
}
