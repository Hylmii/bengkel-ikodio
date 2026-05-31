import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { DtoBuatKendaraan, DtoUbahServisBerkala } from "./dto";

@Injectable()
export class KendaraanService {
  constructor(private readonly prisma: PrismaService) {}

  async daftar(penggunaId: string) {
    return this.prisma.kendaraan.findMany({
      where: { penggunaId },
      orderBy: { dibuatPada: "desc" },
    });
  }

  async buat(penggunaId: string, dto: DtoBuatKendaraan) {
    const platRapi = dto.platNomor.trim().toUpperCase().replace(/\s+/g, " ");
    try {
      return await this.prisma.kendaraan.create({
        data: {
          penggunaId,
          jenis: dto.jenis,
          merk: dto.merk.trim(),
          model: dto.model.trim(),
          tahun: dto.tahun,
          platNomor: platRapi,
          nomorRangka: dto.nomorRangka,
          nomorMesin: dto.nomorMesin,
          warnaKendaraan: dto.warnaKendaraan,
        },
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === "P2002"
      ) {
        throw new ConflictException("Plat nomor sudah terdaftar.");
      }
      throw e;
    }
  }

  async hapus(penggunaId: string, id: string) {
    const milik = await this.prisma.kendaraan.findUnique({
      where: { id },
      select: { id: true, penggunaId: true },
    });
    if (!milik) throw new NotFoundException("Kendaraan tidak ditemukan.");
    if (milik.penggunaId !== penggunaId) {
      throw new ForbiddenException("Bukan kendaraan Anda.");
    }
    await this.prisma.kendaraan.delete({ where: { id } });
    return { sukses: true };
  }

  // ---------- Servis Berkala ----------

  async ubahServisBerkala(
    penggunaId: string,
    id: string,
    dto: DtoUbahServisBerkala,
  ) {
    const milik = await this.prisma.kendaraan.findUnique({
      where: { id },
      select: { id: true, penggunaId: true, intervalServisBulan: true, tanggalServisTerakhir: true },
    });
    if (!milik) throw new NotFoundException("Kendaraan tidak ditemukan.");
    if (milik.penggunaId !== penggunaId) {
      throw new ForbiddenException("Bukan kendaraan Anda.");
    }

    const interval =
      dto.intervalServisBulan ?? milik.intervalServisBulan ?? 6;
    const tanggalTerakhir = dto.tanggalServisTerakhir
      ? new Date(dto.tanggalServisTerakhir)
      : milik.tanggalServisTerakhir;

    let tanggalBerikutnya: Date | null = dto.tanggalServisBerikutnya
      ? new Date(dto.tanggalServisBerikutnya)
      : null;
    if (!tanggalBerikutnya && tanggalTerakhir) {
      tanggalBerikutnya = new Date(tanggalTerakhir);
      tanggalBerikutnya.setMonth(tanggalBerikutnya.getMonth() + interval);
    }

    return this.prisma.kendaraan.update({
      where: { id },
      data: {
        kmTerakhir: dto.kmTerakhir ?? undefined,
        tanggalServisTerakhir: tanggalTerakhir ?? undefined,
        intervalServisBulan: interval,
        tanggalServisBerikutnya: tanggalBerikutnya ?? undefined,
        pengingatTerkirim: false,
      },
    });
  }

  // Endpoint cron: kirim notifikasi pengingat untuk kendaraan yang
  // tanggal servis berikutnya berada dalam 7 hari ke depan dan belum dikirim.
  async cronPengingatServis() {
    const sekarang = new Date();
    const batas = new Date(sekarang);
    batas.setDate(batas.getDate() + 7);

    const daftar = await this.prisma.kendaraan.findMany({
      where: {
        pengingatTerkirim: false,
        tanggalServisBerikutnya: { not: null, lte: batas },
      },
      select: {
        id: true,
        penggunaId: true,
        merk: true,
        model: true,
        platNomor: true,
        tanggalServisBerikutnya: true,
      },
    });

    let terkirim = 0;
    for (const k of daftar) {
      try {
        await this.prisma.notifikasi.create({
          data: {
            penggunaId: k.penggunaId,
            jenis: "SISTEM",
            judul: "Pengingat servis berkala",
            isi: `${k.merk} ${k.model} (${k.platNomor}) dijadwalkan servis pada ${k.tanggalServisBerikutnya?.toISOString().slice(0, 10)}. Segera booking untuk menjaga performa kendaraan.`,
            link: `/akun/kendaraan`,
          },
        });
        await this.prisma.kendaraan.update({
          where: { id: k.id },
          data: { pengingatTerkirim: true },
        });
        terkirim += 1;
      } catch {
        // Lewati kegagalan per-item agar tidak menghentikan batch.
      }
    }

    return { diperiksa: daftar.length, terkirim };
  }
}
