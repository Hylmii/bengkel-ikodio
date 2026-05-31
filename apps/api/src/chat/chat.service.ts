import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { JenisNotifikasi, StatusChat } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { NotifikasiService } from "../notifikasi/notifikasi.service";
import {
  DtoBuatChat,
  DtoKirimPesan,
  DtoTugaskanMekanikChat,
  DtoUbahStatusChat,
} from "./dto";

type Peran = "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";

interface Aktor {
  id: string;
  peran: Peran;
}

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifikasi: NotifikasiService,
  ) {}

  // Pelanggan memulai sesi konsultasi baru dengan satu bengkel.
  async buat(dto: DtoBuatChat, aktor: Aktor) {
    if (aktor.peran !== "PELANGGAN") {
      throw new ForbiddenException("Hanya pelanggan yang dapat memulai chat.");
    }

    const bengkel = await this.prisma.bengkel.findUnique({
      where: { id: dto.bengkelId },
      select: { id: true, nama: true, pemilikId: true, status: true },
    });
    if (!bengkel) throw new NotFoundException("Bengkel tidak ditemukan.");
    if (bengkel.status !== "AKTIF") {
      throw new BadRequestException("Bengkel belum aktif.");
    }

    if (dto.kendaraanId) {
      const kendaraan = await this.prisma.kendaraan.findUnique({
        where: { id: dto.kendaraanId },
        select: { penggunaId: true },
      });
      if (!kendaraan || kendaraan.penggunaId !== aktor.id) {
        throw new ForbiddenException("Kendaraan bukan milik Anda.");
      }
    }

    const chat = await this.prisma.chatKonsultasi.create({
      data: {
        pelangganId: aktor.id,
        bengkelId: dto.bengkelId,
        kendaraanId: dto.kendaraanId ?? null,
        judulSingkat: dto.judulSingkat?.trim() || null,
        pesan: {
          create: {
            pengirimId: aktor.id,
            isi: dto.pesanAwal.trim(),
          },
        },
      },
      include: this.includeRingkas(),
    });

    await this.notifikasi.kirim({
      penggunaId: bengkel.pemilikId,
      jenis: JenisNotifikasi.CHAT,
      judul: "Konsultasi baru",
      isi: `Ada pertanyaan baru untuk ${bengkel.nama}.`,
      link: `/mitra/chat/${chat.id}`,
    });

    return chat;
  }

  async daftarMilikPelanggan(aktor: Aktor) {
    if (aktor.peran !== "PELANGGAN") {
      throw new ForbiddenException("Endpoint khusus pelanggan.");
    }
    return this.prisma.chatKonsultasi.findMany({
      where: { pelangganId: aktor.id },
      orderBy: { diperbaruiPada: "desc" },
      include: this.includeRingkas(),
    });
  }

  async daftarUntukBengkel(bengkelId: string, aktor: Aktor) {
    await this.pastikanMitraBengkel(bengkelId, aktor);
    return this.prisma.chatKonsultasi.findMany({
      where: { bengkelId },
      orderBy: { diperbaruiPada: "desc" },
      include: this.includeRingkas(),
    });
  }

  async daftarUntukMekanik(aktor: Aktor) {
    if (aktor.peran !== "MEKANIK") {
      throw new ForbiddenException("Endpoint khusus mekanik.");
    }
    const profil = await this.prisma.mekanik.findFirst({
      where: { penggunaId: aktor.id },
      select: { id: true },
    });
    if (!profil) return [];
    return this.prisma.chatKonsultasi.findMany({
      where: { mekanikId: profil.id },
      orderBy: { diperbaruiPada: "desc" },
      include: this.includeRingkas(),
    });
  }

  async detail(id: string, aktor: Aktor) {
    const chat = await this.muat(id);
    await this.pastikanBolehAkses(chat, aktor);
    return chat;
  }

  async daftarPesan(chatId: string, aktor: Aktor, sejak?: Date) {
    const chat = await this.muat(chatId);
    await this.pastikanBolehAkses(chat, aktor);
    const pesan = await this.prisma.pesanChat.findMany({
      where: {
        chatId,
        ...(sejak ? { dibuatPada: { gt: sejak } } : {}),
      },
      orderBy: { dibuatPada: "asc" },
      include: {
        pengirim: { select: { id: true, namaLengkap: true, peran: true } },
      },
    });

    // Tandai pesan dari pihak lain sebagai terbaca.
    await this.prisma.pesanChat.updateMany({
      where: {
        chatId,
        pengirimId: { not: aktor.id },
        dibacaPada: null,
      },
      data: { dibacaPada: new Date() },
    });

    return pesan;
  }

  async kirimPesan(chatId: string, dto: DtoKirimPesan, aktor: Aktor) {
    const chat = await this.muat(chatId);
    await this.pastikanBolehAkses(chat, aktor);
    if (chat.status !== StatusChat.AKTIF) {
      throw new BadRequestException("Sesi chat sudah ditutup.");
    }

    const pesan = await this.prisma.pesanChat.create({
      data: {
        chatId,
        pengirimId: aktor.id,
        isi: dto.isi.trim(),
        lampiran: dto.lampiran ?? [],
      },
      include: {
        pengirim: { select: { id: true, namaLengkap: true, peran: true } },
      },
    });

    await this.prisma.chatKonsultasi.update({
      where: { id: chatId },
      data: { diperbaruiPada: new Date() },
    });

    // Notifikasi ke lawan bicara. Kalau pengirim pelanggan, kirim ke pemilik
    // (atau mekanik yang ditugaskan). Kalau pengirim dari sisi bengkel, kirim
    // ke pelanggan.
    if (aktor.id === chat.pelangganId) {
      const targetId = chat.mekanik?.penggunaId ?? chat.bengkel.pemilikId;
      if (targetId) {
        await this.notifikasi.kirim({
          penggunaId: targetId,
          jenis: JenisNotifikasi.CHAT,
          judul: "Pesan baru dari pelanggan",
          isi: ringkasIsi(dto.isi),
          link: `/mitra/chat/${chatId}`,
        });
      }
    } else {
      await this.notifikasi.kirim({
        penggunaId: chat.pelangganId,
        jenis: JenisNotifikasi.CHAT,
        judul: `Balasan dari ${chat.bengkel.nama}`,
        isi: ringkasIsi(dto.isi),
        link: `/akun/chat/${chatId}`,
      });
    }

    return pesan;
  }

  async tugaskanMekanik(
    chatId: string,
    dto: DtoTugaskanMekanikChat,
    aktor: Aktor,
  ) {
    const chat = await this.muat(chatId);
    await this.pastikanMitraBengkel(chat.bengkelId, aktor);

    const mekanikId = dto.mekanikId ?? null;
    if (mekanikId) {
      const mekanik = await this.prisma.mekanik.findUnique({
        where: { id: mekanikId },
        select: { id: true, bengkelId: true, statusAktif: true, penggunaId: true },
      });
      if (!mekanik || mekanik.bengkelId !== chat.bengkelId) {
        throw new BadRequestException("Mekanik bukan bagian dari bengkel ini.");
      }
      if (!mekanik.statusAktif) {
        throw new BadRequestException("Mekanik tidak aktif.");
      }
      if (mekanik.penggunaId) {
        await this.notifikasi.kirim({
          penggunaId: mekanik.penggunaId,
          jenis: JenisNotifikasi.CHAT,
          judul: "Konsultasi baru",
          isi: `Anda ditugaskan menangani konsultasi di ${chat.bengkel.nama}.`,
          link: `/mekanik/chat/${chatId}`,
        });
      }
    }

    return this.prisma.chatKonsultasi.update({
      where: { id: chatId },
      data: { mekanikId },
      include: this.includeRingkas(),
    });
  }

  async ubahStatus(chatId: string, dto: DtoUbahStatusChat, aktor: Aktor) {
    const chat = await this.muat(chatId);
    await this.pastikanBolehAkses(chat, aktor);
    return this.prisma.chatKonsultasi.update({
      where: { id: chatId },
      data: { status: dto.status },
      include: this.includeRingkas(),
    });
  }

  // ---------- helper internal ----------

  private includeRingkas() {
    return {
      pelanggan: { select: { id: true, namaLengkap: true } },
      bengkel: { select: { id: true, nama: true, pemilikId: true } },
      mekanik: {
        select: { id: true, namaLengkap: true, penggunaId: true },
      },
      kendaraan: {
        select: { id: true, merk: true, model: true, platNomor: true },
      },
      _count: { select: { pesan: true } },
    } as const;
  }

  private async muat(id: string) {
    const chat = await this.prisma.chatKonsultasi.findUnique({
      where: { id },
      include: this.includeRingkas(),
    });
    if (!chat) throw new NotFoundException("Chat tidak ditemukan.");
    return chat;
  }

  private async pastikanBolehAkses(
    chat: Awaited<ReturnType<ChatService["muat"]>>,
    aktor: Aktor,
  ) {
    if (aktor.peran === "ADMIN") return;
    if (aktor.id === chat.pelangganId) return;
    if (aktor.peran === "PEMILIK_BENGKEL" && chat.bengkel.pemilikId === aktor.id) {
      return;
    }
    if (aktor.peran === "MEKANIK" && chat.mekanik?.penggunaId === aktor.id) {
      return;
    }
    throw new ForbiddenException("Anda tidak memiliki akses ke chat ini.");
  }

  private async pastikanMitraBengkel(bengkelId: string, aktor: Aktor) {
    if (aktor.peran === "ADMIN") return;
    if (aktor.peran !== "PEMILIK_BENGKEL") {
      throw new ForbiddenException("Hanya pemilik bengkel.");
    }
    const bengkel = await this.prisma.bengkel.findUnique({
      where: { id: bengkelId },
      select: { pemilikId: true },
    });
    if (!bengkel || bengkel.pemilikId !== aktor.id) {
      throw new ForbiddenException("Bukan bengkel milik Anda.");
    }
  }
}

function ringkasIsi(isi: string): string {
  const teks = isi.trim().replace(/\s+/g, " ");
  return teks.length > 80 ? teks.slice(0, 77) + "..." : teks;
}
