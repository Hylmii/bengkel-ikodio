import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  JenisNotifikasi,
  MetodePembayaran,
  Prisma,
  StatusBooking,
  StatusPembayaran,
} from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { NotifikasiService } from "../notifikasi/notifikasi.service";
import {
  DtoBuatInvoice,
  DtoItemServis,
  DtoUbahMetode,
  DtoWebhookGateway,
} from "./dto";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

// Booking harus berada pada salah satu status berikut sebelum invoice
// boleh dibuat. Sengaja tidak mengizinkan MENUNGGU_KONFIRMASI/DITERIMA
// agar mitra tidak menerbitkan tagihan sebelum diagnosa selesai.
const STATUS_INVOICEABLE: StatusBooking[] = [
  StatusBooking.DIAGNOSA,
  StatusBooking.PENGERJAAN,
  StatusBooking.QUALITY_CHECK,
  StatusBooking.SELESAI,
];

@Injectable()
export class TransaksiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifikasi: NotifikasiService,
    private readonly konfig: ConfigService,
  ) {}

  async buatInvoice(pengguna: KontekPengguna, dto: DtoBuatInvoice) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
      include: {
        bengkel: { select: { id: true, nama: true, pemilikId: true } },
        transaksi: { select: { id: true } },
      },
    });
    if (!booking) throw new NotFoundException("Booking tidak ditemukan");
    if (booking.transaksi) {
      throw new BadRequestException("Invoice sudah pernah dibuat untuk booking ini");
    }
    if (!STATUS_INVOICEABLE.includes(booking.status)) {
      throw new BadRequestException(
        "Invoice hanya bisa dibuat setelah diagnosa selesai",
      );
    }
    const milikMitra =
      pengguna.peran === "PEMILIK_BENGKEL" &&
      booking.bengkel.pemilikId === pengguna.id;
    if (!milikMitra && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Hanya pemilik bengkel yang boleh menerbitkan invoice");
    }

    const itemsData = dto.items.map((it) => this.normalisasiItem(it));
    const total = itemsData.reduce(
      (acc, it) => acc.plus(it.subtotal),
      new Prisma.Decimal(0),
    );
    const nomorInvoice = await this.generateNomorInvoice();
    const kedaluwarsaPada = this.hitungKedaluwarsa(dto.metode, dto.kadaluarsaMenit);
    const kodeReferensi =
      dto.metode === MetodePembayaran.TUNAI
        ? null
        : this.generateKodeReferensi(nomorInvoice);

    const hasil = await this.prisma.$transaction(async (tx) => {
      await tx.servisItem.createMany({
        data: itemsData.map((it) => ({
          bookingId: booking.id,
          jenis: it.jenis,
          namaItem: it.namaItem,
          sparepartId: it.sparepartId ?? null,
          kuantitas: it.kuantitas,
          hargaSatuan: it.hargaSatuan,
          subtotal: it.subtotal,
          catatan: it.catatan ?? null,
        })),
      });

      await tx.booking.update({
        where: { id: booking.id },
        data: { totalBiaya: total },
      });

      return tx.transaksi.create({
        data: {
          bookingId: booking.id,
          nomorInvoice,
          metode: dto.metode,
          status: StatusPembayaran.MENUNGGU,
          totalTagihan: total,
          kodeReferensi,
          kedaluwarsaPada,
        },
      });
    });

    await this.notifikasi.kirim({
      penggunaId: booking.penggunaId,
      jenis: JenisNotifikasi.PEMBAYARAN,
      judul: "Invoice baru diterbitkan",
      isi: `Tagihan ${nomorInvoice} senilai Rp ${total.toFixed(0)} menunggu pembayaran.`,
      link: `/akun/transaksi/${hasil.id}`,
    });

    return hasil;
  }

  async ubahMetode(pengguna: KontekPengguna, id: string, dto: DtoUbahMetode) {
    const trx = await this.muatTransaksi(id);
    if (trx.booking.penggunaId !== pengguna.id && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Bukan invoice Anda");
    }
    if (trx.status !== StatusPembayaran.MENUNGGU) {
      throw new BadRequestException("Metode hanya bisa diubah saat invoice menunggu pembayaran");
    }
    const kodeReferensi =
      dto.metode === MetodePembayaran.TUNAI
        ? null
        : this.generateKodeReferensi(trx.nomorInvoice);
    return this.prisma.transaksi.update({
      where: { id },
      data: {
        metode: dto.metode,
        kodeReferensi,
        kedaluwarsaPada: this.hitungKedaluwarsa(dto.metode),
      },
    });
  }

  async konfirmasiTunai(pengguna: KontekPengguna, id: string) {
    const trx = await this.muatTransaksi(id);
    const milikMitra =
      pengguna.peran === "PEMILIK_BENGKEL" &&
      trx.booking.bengkel.pemilikId === pengguna.id;
    if (!milikMitra && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Hanya pemilik bengkel yang boleh mengonfirmasi pembayaran tunai");
    }
    if (trx.metode !== MetodePembayaran.TUNAI) {
      throw new BadRequestException("Invoice ini bukan metode tunai");
    }
    if (trx.status !== StatusPembayaran.MENUNGGU) {
      throw new BadRequestException("Status invoice tidak menunggu pembayaran");
    }
    return this.tandaiDibayar(trx.id, trx.totalTagihan, trx.booking.penggunaId);
  }

  async batalkan(pengguna: KontekPengguna, id: string) {
    const trx = await this.muatTransaksi(id);
    const pelanggan = trx.booking.penggunaId === pengguna.id;
    const mitra =
      pengguna.peran === "PEMILIK_BENGKEL" &&
      trx.booking.bengkel.pemilikId === pengguna.id;
    if (!pelanggan && !mitra && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Tidak berhak membatalkan invoice ini");
    }
    if (trx.status !== StatusPembayaran.MENUNGGU) {
      throw new BadRequestException("Hanya invoice menunggu yang bisa dibatalkan");
    }
    return this.prisma.transaksi.update({
      where: { id },
      data: { status: StatusPembayaran.DIBATALKAN },
    });
  }

  // Endpoint webhook gateway pembayaran (mock). Diamankan dengan shared
  // secret di header dan validasi kodeReferensi yang terdaftar.
  async webhookGateway(token: string | undefined, dto: DtoWebhookGateway) {
    const rahasia = this.konfig.get<string>("GATEWAY_WEBHOOK_TOKEN");
    if (!rahasia || token !== rahasia) {
      throw new UnauthorizedException("Token webhook tidak valid");
    }
    const trx = await this.prisma.transaksi.findUnique({
      where: { kodeReferensi: dto.kodeReferensi },
      include: { booking: { select: { penggunaId: true } } },
    });
    if (!trx) throw new NotFoundException("Referensi tidak ditemukan");
    if (trx.status !== StatusPembayaran.MENUNGGU) {
      return { sukses: true, catatan: "Status sudah final, abaikan" };
    }
    if (dto.status === "DIBAYAR") {
      const totalDibayar = dto.totalDibayar
        ? new Prisma.Decimal(dto.totalDibayar)
        : trx.totalTagihan;
      await this.tandaiDibayar(trx.id, totalDibayar, trx.booking.penggunaId);
    } else {
      await this.prisma.transaksi.update({
        where: { id: trx.id },
        data: {
          status:
            dto.status === "KEDALUWARSA"
              ? StatusPembayaran.KEDALUWARSA
              : StatusPembayaran.DIBATALKAN,
        },
      });
    }
    return { sukses: true };
  }

  async detail(pengguna: KontekPengguna, id: string) {
    const trx = await this.muatTransaksi(id);
    const pelanggan = trx.booking.penggunaId === pengguna.id;
    const mitra =
      pengguna.peran === "PEMILIK_BENGKEL" &&
      trx.booking.bengkel.pemilikId === pengguna.id;
    if (!pelanggan && !mitra && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Tidak berhak melihat invoice ini");
    }
    return trx;
  }

  async daftarMilikSaya(penggunaId: string) {
    return this.prisma.transaksi.findMany({
      where: { booking: { penggunaId } },
      orderBy: { dibuatPada: "desc" },
      include: {
        booking: {
          select: {
            id: true,
            jadwalServis: true,
            bengkel: { select: { id: true, nama: true } },
          },
        },
      },
    });
  }

  async daftarUntukBengkel(pengguna: KontekPengguna, bengkelId: string) {
    const bengkel = await this.prisma.bengkel.findUnique({
      where: { id: bengkelId },
      select: { pemilikId: true },
    });
    if (!bengkel) throw new NotFoundException("Bengkel tidak ditemukan");
    if (bengkel.pemilikId !== pengguna.id && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Bukan bengkel Anda");
    }
    return this.prisma.transaksi.findMany({
      where: { booking: { bengkelId } },
      orderBy: { dibuatPada: "desc" },
      include: {
        booking: {
          select: {
            id: true,
            jadwalServis: true,
            pengguna: { select: { id: true, namaLengkap: true } },
          },
        },
      },
    });
  }

  // ------- helper internal -------

  private async muatTransaksi(id: string) {
    const trx = await this.prisma.transaksi.findUnique({
      where: { id },
      include: {
        booking: {
          include: {
            bengkel: { select: { id: true, nama: true, pemilikId: true } },
            servisItems: true,
          },
        },
      },
    });
    if (!trx) throw new NotFoundException("Invoice tidak ditemukan");
    return trx;
  }

  private async tandaiDibayar(
    id: string,
    totalDibayar: Prisma.Decimal,
    penggunaId: string,
  ) {
    const diperbarui = await this.prisma.transaksi.update({
      where: { id },
      data: {
        status: StatusPembayaran.DIBAYAR,
        totalDibayar,
        tanggalBayar: new Date(),
      },
    });
    await this.notifikasi.kirim({
      penggunaId,
      jenis: JenisNotifikasi.PEMBAYARAN,
      judul: "Pembayaran diterima",
      isi: `Invoice ${diperbarui.nomorInvoice} telah lunas.`,
      link: `/akun/transaksi/${diperbarui.id}`,
    });
    return diperbarui;
  }

  private normalisasiItem(it: DtoItemServis) {
    const harga = new Prisma.Decimal(it.hargaSatuan);
    if (harga.isNegative()) {
      throw new BadRequestException("Harga satuan tidak boleh negatif");
    }
    const subtotal = harga.mul(it.kuantitas);
    return {
      jenis: it.jenis,
      namaItem: it.namaItem.trim(),
      sparepartId: it.sparepartId,
      kuantitas: it.kuantitas,
      hargaSatuan: harga,
      subtotal,
      catatan: it.catatan?.trim(),
    };
  }

  private async generateNomorInvoice() {
    // Format: INV-YYYYMMDD-XXXX. Cukup unik untuk skala MVP karena
    // dikombinasikan dengan unique constraint di DB.
    const hari = new Date();
    const tgl = `${hari.getFullYear()}${String(hari.getMonth() + 1).padStart(2, "0")}${String(
      hari.getDate(),
    ).padStart(2, "0")}`;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const acak = Math.floor(1000 + Math.random() * 9000);
      const kandidat = `INV-${tgl}-${acak}`;
      const ada = await this.prisma.transaksi.findUnique({
        where: { nomorInvoice: kandidat },
        select: { id: true },
      });
      if (!ada) return kandidat;
    }
    throw new BadRequestException("Gagal membuat nomor invoice unik");
  }

  private generateKodeReferensi(nomorInvoice: string) {
    const suffix = Math.random().toString(36).slice(2, 10).toUpperCase();
    return `${nomorInvoice}-${suffix}`;
  }

  private hitungKedaluwarsa(metode: MetodePembayaran, menit?: number) {
    if (metode === MetodePembayaran.TUNAI) return null;
    const durasi = menit ?? 60 * 24; // default 24 jam
    return new Date(Date.now() + durasi * 60 * 1000);
  }

  async statistikBengkel(
    pengguna: KontekPengguna,
    bengkelId: string,
    rentang: "mingguan" | "bulanan",
  ) {
    const bengkel = await this.prisma.bengkel.findUnique({
      where: { id: bengkelId },
      select: { pemilikId: true },
    });
    if (!bengkel) throw new NotFoundException("Bengkel tidak ditemukan");
    if (bengkel.pemilikId !== pengguna.id && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Bukan bengkel Anda");
    }

    const sekarang = new Date();
    const titik: { kunci: string; mulai: Date; selesai: Date }[] = [];

    if (rentang === "mingguan") {
      // 14 hari terakhir, granular per hari.
      const akhir = new Date(sekarang);
      akhir.setHours(0, 0, 0, 0);
      for (let i = 13; i >= 0; i--) {
        const mulai = new Date(akhir);
        mulai.setDate(mulai.getDate() - i);
        const selesai = new Date(mulai);
        selesai.setDate(selesai.getDate() + 1);
        titik.push({
          kunci: mulai.toISOString().slice(0, 10),
          mulai,
          selesai,
        });
      }
    } else {
      // 6 bulan terakhir, granular per bulan kalender.
      const acuan = new Date(sekarang.getFullYear(), sekarang.getMonth(), 1);
      for (let i = 5; i >= 0; i--) {
        const mulai = new Date(acuan.getFullYear(), acuan.getMonth() - i, 1);
        const selesai = new Date(
          acuan.getFullYear(),
          acuan.getMonth() - i + 1,
          1,
        );
        const kunci = `${mulai.getFullYear()}-${String(
          mulai.getMonth() + 1,
        ).padStart(2, "0")}`;
        titik.push({ kunci, mulai, selesai });
      }
    }

    const mulaiPertama = titik[0]!.mulai;
    const selesaiTerakhir = titik[titik.length - 1]!.selesai;

    const transaksi = await this.prisma.transaksi.findMany({
      where: {
        booking: { bengkelId },
        status: StatusPembayaran.DIBAYAR,
        tanggalBayar: { gte: mulaiPertama, lt: selesaiTerakhir },
      },
      select: { totalDibayar: true, tanggalBayar: true },
    });

    return titik.map((t) => {
      const total = transaksi
        .filter(
          (trx) =>
            trx.tanggalBayar !== null &&
            trx.tanggalBayar >= t.mulai &&
            trx.tanggalBayar < t.selesai,
        )
        .reduce(
          (sum, trx) => sum + Number(trx.totalDibayar),
          0,
        );
      const jumlah = transaksi.filter(
        (trx) =>
          trx.tanggalBayar !== null &&
          trx.tanggalBayar >= t.mulai &&
          trx.tanggalBayar < t.selesai,
      ).length;
      return { kunci: t.kunci, pendapatan: total, jumlahTransaksi: jumlah };
    });
  }
}
