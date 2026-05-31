import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { JenisNotifikasi, Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { NotifikasiService } from "../notifikasi/notifikasi.service";
import { DtoBuatMekanik, DtoUbahMekanik } from "./dto";

type Peran = "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";

interface Aktor {
  id: string;
  peran: Peran;
}

@Injectable()
export class MekanikService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifikasi: NotifikasiService,
  ) {}

  async daftarUntukBengkel(bengkelId: string, aktor: Aktor) {
    await this.pastikanMitraBengkel(bengkelId, aktor);
    return this.prisma.mekanik.findMany({
      where: { bengkelId },
      orderBy: [{ statusAktif: "desc" }, { namaLengkap: "asc" }],
    });
  }

  async daftarPublik(bengkelId: string) {
    return this.prisma.mekanik.findMany({
      where: { bengkelId, statusAktif: true },
      select: {
        id: true,
        namaLengkap: true,
        foto: true,
        spesialisasi: true,
        pengalamanTahun: true,
        ratingRataRata: true,
        jumlahUlasan: true,
      },
      orderBy: { ratingRataRata: "desc" },
    });
  }

  async buat(dto: DtoBuatMekanik, aktor: Aktor) {
    await this.pastikanMitraBengkel(dto.bengkelId, aktor);

    if (dto.penggunaId) {
      const pengguna = await this.prisma.pengguna.findUnique({
        where: { id: dto.penggunaId },
        select: { id: true, peran: true },
      });
      if (!pengguna) throw new NotFoundException("Pengguna tidak ditemukan");
      if (pengguna.peran !== "MEKANIK") {
        throw new BadRequestException("Akun harus berperan MEKANIK");
      }
      const sudahAda = await this.prisma.mekanik.findUnique({
        where: { penggunaId: dto.penggunaId },
        select: { id: true },
      });
      if (sudahAda) {
        throw new BadRequestException("Akun sudah ditautkan ke profil mekanik lain");
      }
    }

    return this.prisma.mekanik.create({
      data: {
        bengkelId: dto.bengkelId,
        namaLengkap: dto.namaLengkap,
        nomorTelepon: dto.nomorTelepon,
        foto: dto.foto,
        spesialisasi: dto.spesialisasi ?? [],
        sertifikat: dto.sertifikat ?? [],
        pengalamanTahun: dto.pengalamanTahun ?? 0,
        penggunaId: dto.penggunaId,
      },
    });
  }

  async ubah(id: string, dto: DtoUbahMekanik, aktor: Aktor) {
    const mekanik = await this.muat(id);
    await this.pastikanMitraBengkel(mekanik.bengkelId, aktor);

    const data: Prisma.MekanikUpdateInput = {};
    if (dto.namaLengkap !== undefined) data.namaLengkap = dto.namaLengkap;
    if (dto.nomorTelepon !== undefined) data.nomorTelepon = dto.nomorTelepon;
    if (dto.foto !== undefined) data.foto = dto.foto;
    if (dto.spesialisasi !== undefined) data.spesialisasi = dto.spesialisasi;
    if (dto.sertifikat !== undefined) data.sertifikat = dto.sertifikat;
    if (dto.pengalamanTahun !== undefined) data.pengalamanTahun = dto.pengalamanTahun;
    if (dto.statusAktif !== undefined) data.statusAktif = dto.statusAktif;

    return this.prisma.mekanik.update({ where: { id }, data });
  }

  async hapus(id: string, aktor: Aktor) {
    const mekanik = await this.muat(id);
    await this.pastikanMitraBengkel(mekanik.bengkelId, aktor);

    const dipakai = await this.prisma.booking.count({
      where: { mekanikId: id },
    });
    if (dipakai > 0) {
      // Soft-deactivate agar histori booking tetap terjaga.
      return this.prisma.mekanik.update({
        where: { id },
        data: { statusAktif: false },
      });
    }
    return this.prisma.mekanik.delete({ where: { id } });
  }

  async tugaskanKeBooking(
    bookingId: string,
    mekanikId: string | null,
    aktor: Aktor,
  ) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { bengkel: { select: { id: true, pemilikId: true, nama: true } } },
    });
    if (!booking) throw new NotFoundException("Booking tidak ditemukan");
    if (aktor.peran !== "ADMIN" && booking.bengkel.pemilikId !== aktor.id) {
      throw new ForbiddenException("Bukan bengkel Anda");
    }

    if (mekanikId) {
      const mekanik = await this.prisma.mekanik.findUnique({
        where: { id: mekanikId },
        select: { bengkelId: true, statusAktif: true, namaLengkap: true, penggunaId: true },
      });
      if (!mekanik) throw new NotFoundException("Mekanik tidak ditemukan");
      if (mekanik.bengkelId !== booking.bengkelId) {
        throw new BadRequestException("Mekanik bukan milik bengkel ini");
      }
      if (!mekanik.statusAktif) {
        throw new BadRequestException("Mekanik tidak aktif");
      }

      const hasil = await this.prisma.booking.update({
        where: { id: bookingId },
        data: { mekanikId },
      });

      if (mekanik.penggunaId) {
        await this.notifikasi.kirim({
          penggunaId: mekanik.penggunaId,
          jenis: JenisNotifikasi.BOOKING,
          judul: "Tugas baru",
          isi: `Anda ditugaskan menangani booking di ${booking.bengkel.nama}.`,
          link: `/mekanik/booking/${booking.id}`,
        });
      }
      return hasil;
    }

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: { mekanikId: null },
    });
  }

  private async muat(id: string) {
    const mekanik = await this.prisma.mekanik.findUnique({ where: { id } });
    if (!mekanik) throw new NotFoundException("Mekanik tidak ditemukan");
    return mekanik;
  }

  async statistik(id: string, aktor: Aktor) {
    const mekanik = await this.muat(id);
    // Mekanik yang login boleh lihat statistik dirinya sendiri.
    const mekanikSendiri =
      aktor.peran === "MEKANIK" && mekanik.penggunaId === aktor.id;
    if (!mekanikSendiri) {
      await this.pastikanMitraBengkel(mekanik.bengkelId, aktor);
    }

    const sekarang = new Date();
    const awalBulan = new Date(sekarang.getFullYear(), sekarang.getMonth(), 1);

    const [
      totalBooking,
      bookingSelesai,
      bookingBerjalan,
      bookingBulanIni,
      agregatTotalBiaya,
    ] = await this.prisma.$transaction([
      this.prisma.booking.count({ where: { mekanikId: id } }),
      this.prisma.booking.count({
        where: { mekanikId: id, status: "SELESAI" },
      }),
      this.prisma.booking.count({
        where: {
          mekanikId: id,
          status: { in: ["DITERIMA", "DIAGNOSA", "PENGERJAAN", "QUALITY_CHECK"] },
        },
      }),
      this.prisma.booking.count({
        where: { mekanikId: id, dibuatPada: { gte: awalBulan } },
      }),
      this.prisma.booking.aggregate({
        where: { mekanikId: id, status: "SELESAI" },
        _sum: { totalBiaya: true },
      }),
    ]);

    return {
      mekanikId: id,
      namaLengkap: mekanik.namaLengkap,
      ratingRataRata: mekanik.ratingRataRata,
      jumlahUlasan: mekanik.jumlahUlasan,
      totalBooking,
      bookingSelesai,
      bookingBerjalan,
      bookingBulanIni,
      totalNilaiPengerjaan: agregatTotalBiaya._sum.totalBiaya ?? 0,
    };
  }

  private async pastikanMitraBengkel(bengkelId: string, aktor: Aktor) {
    if (aktor.peran === "ADMIN") return;
    if (aktor.peran !== "PEMILIK_BENGKEL") {
      throw new ForbiddenException("Hanya pemilik bengkel atau admin");
    }
    const bengkel = await this.prisma.bengkel.findUnique({
      where: { id: bengkelId },
      select: { pemilikId: true },
    });
    if (!bengkel) throw new NotFoundException("Bengkel tidak ditemukan");
    if (bengkel.pemilikId !== aktor.id) {
      throw new ForbiddenException("Bukan bengkel Anda");
    }
  }
}
