import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import { DtoBuatLokasi, DtoUbahLokasi } from "./dto";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

@Injectable()
export class LokasiService {
  constructor(private readonly prisma: PrismaService) {}

  daftarMilikSaya(pengguna: KontekPengguna) {
    return this.prisma.lokasi.findMany({
      where: { penggunaId: pengguna.id },
      orderBy: [{ isUtama: "desc" }, { dibuatPada: "asc" }],
    });
  }

  async detail(pengguna: KontekPengguna, id: string) {
    const lokasi = await this.prisma.lokasi.findUnique({ where: { id } });
    if (!lokasi) throw new NotFoundException("Alamat tidak ditemukan.");
    if (lokasi.penggunaId !== pengguna.id && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Tidak berhak mengakses alamat ini.");
    }
    return lokasi;
  }

  async buat(pengguna: KontekPengguna, dto: DtoBuatLokasi) {
    return this.prisma.$transaction(async (tx) => {
      if (dto.isUtama) {
        await tx.lokasi.updateMany({
          where: { penggunaId: pengguna.id, isUtama: true },
          data: { isUtama: false },
        });
      } else {
        const adaUtama = await tx.lokasi.findFirst({
          where: { penggunaId: pengguna.id, isUtama: true },
          select: { id: true },
        });
        if (!adaUtama) dto.isUtama = true;
      }
      return tx.lokasi.create({
        data: {
          penggunaId: pengguna.id,
          label: dto.label,
          alamatLengkap: dto.alamatLengkap,
          provinsi: dto.provinsi,
          kota: dto.kota,
          kecamatan: dto.kecamatan,
          kodePos: dto.kodePos,
          lintang: dto.lintang,
          bujur: dto.bujur,
          catatan: dto.catatan,
          isUtama: dto.isUtama ?? false,
        },
      });
    });
  }

  async ubah(pengguna: KontekPengguna, id: string, dto: DtoUbahLokasi) {
    const lokasi = await this.detail(pengguna, id);
    return this.prisma.$transaction(async (tx) => {
      if (dto.isUtama) {
        await tx.lokasi.updateMany({
          where: { penggunaId: lokasi.penggunaId, isUtama: true, NOT: { id } },
          data: { isUtama: false },
        });
      }
      return tx.lokasi.update({
        where: { id },
        data: {
          label: dto.label ?? undefined,
          alamatLengkap: dto.alamatLengkap ?? undefined,
          provinsi: dto.provinsi ?? undefined,
          kota: dto.kota ?? undefined,
          kecamatan: dto.kecamatan ?? undefined,
          kodePos: dto.kodePos ?? undefined,
          lintang: dto.lintang ?? undefined,
          bujur: dto.bujur ?? undefined,
          catatan: dto.catatan ?? undefined,
          isUtama: dto.isUtama ?? undefined,
        },
      });
    });
  }

  async hapus(pengguna: KontekPengguna, id: string) {
    const lokasi = await this.detail(pengguna, id);
    await this.prisma.lokasi.delete({ where: { id: lokasi.id } });
    if (lokasi.isUtama) {
      const pengganti = await this.prisma.lokasi.findFirst({
        where: { penggunaId: lokasi.penggunaId },
        orderBy: { dibuatPada: "asc" },
        select: { id: true },
      });
      if (pengganti) {
        await this.prisma.lokasi.update({
          where: { id: pengganti.id },
          data: { isUtama: true },
        });
      }
    }
    return { sukses: true };
  }

  async jadikanUtama(pengguna: KontekPengguna, id: string) {
    const lokasi = await this.detail(pengguna, id);
    await this.prisma.$transaction([
      this.prisma.lokasi.updateMany({
        where: { penggunaId: lokasi.penggunaId, isUtama: true },
        data: { isUtama: false },
      }),
      this.prisma.lokasi.update({
        where: { id: lokasi.id },
        data: { isUtama: true },
      }),
    ]);
    return this.prisma.lokasi.findUnique({ where: { id: lokasi.id } });
  }
}
