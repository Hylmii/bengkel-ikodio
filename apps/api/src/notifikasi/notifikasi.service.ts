import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { JenisNotifikasi, Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";

interface PayloadKirim {
  penggunaId: string;
  jenis: JenisNotifikasi;
  judul: string;
  isi: string;
  link?: string;
}

@Injectable()
export class NotifikasiService {
  private readonly log = new Logger(NotifikasiService.name);

  constructor(private readonly prisma: PrismaService) {}

  // Dipakai oleh modul lain (BookingService, UlasanService, dst) untuk
  // mencatat notifikasi. Kegagalan tidak boleh menggagalkan transaksi
  // domain utama, sehingga error hanya di-log.
  async kirim(payload: PayloadKirim) {
    try {
      return await this.prisma.notifikasi.create({ data: payload });
    } catch (err) {
      this.log.error("Gagal mengirim notifikasi", err as Error);
      return null;
    }
  }

  async kirimBanyak(payloads: PayloadKirim[]) {
    if (payloads.length === 0) return { count: 0 };
    try {
      return await this.prisma.notifikasi.createMany({ data: payloads });
    } catch (err) {
      this.log.error("Gagal mengirim notifikasi massal", err as Error);
      return { count: 0 };
    }
  }

  async daftarMilikSaya(
    penggunaId: string,
    opsi: { jenis?: string; belumDibaca?: boolean; limit?: number } = {},
  ) {
    const where: Prisma.NotifikasiWhereInput = { penggunaId };
    if (opsi.jenis) {
      where.jenis = opsi.jenis as JenisNotifikasi;
    }
    if (opsi.belumDibaca) {
      where.sudahDibaca = false;
    }
    const take = Math.min(Math.max(opsi.limit ?? 30, 1), 100);
    return this.prisma.notifikasi.findMany({
      where,
      orderBy: { dibuatPada: "desc" },
      take,
    });
  }

  async jumlahBelumDibaca(penggunaId: string) {
    const jumlah = await this.prisma.notifikasi.count({
      where: { penggunaId, sudahDibaca: false },
    });
    return { jumlah };
  }

  async tandaiBaca(penggunaId: string, id: string) {
    const notif = await this.prisma.notifikasi.findUnique({
      where: { id },
      select: { id: true, penggunaId: true },
    });
    if (!notif || notif.penggunaId !== penggunaId) {
      throw new NotFoundException("Notifikasi tidak ditemukan");
    }
    return this.prisma.notifikasi.update({
      where: { id },
      data: { sudahDibaca: true },
    });
  }

  async tandaiBacaSemua(penggunaId: string) {
    const hasil = await this.prisma.notifikasi.updateMany({
      where: { penggunaId, sudahDibaca: false },
      data: { sudahDibaca: true },
    });
    return { diubah: hasil.count };
  }

  async hapus(penggunaId: string, id: string) {
    const notif = await this.prisma.notifikasi.findUnique({
      where: { id },
      select: { id: true, penggunaId: true },
    });
    if (!notif || notif.penggunaId !== penggunaId) {
      throw new NotFoundException("Notifikasi tidak ditemukan");
    }
    await this.prisma.notifikasi.delete({ where: { id } });
    return { sukses: true };
  }
}
