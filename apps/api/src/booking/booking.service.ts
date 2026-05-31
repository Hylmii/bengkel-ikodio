import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { JenisNotifikasi, PeranPengguna, Prisma, StatusBooking } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { NotifikasiService } from "../notifikasi/notifikasi.service";
import { DtoBuatBooking, DtoUbahJadwalBooking, DtoUbahStatusBooking } from "./dto";

interface KontekPengguna {
  id: string;
  peran: PeranPengguna;
}

// Transisi status yang diizinkan. Pelanggan hanya boleh membatalkan
// selama belum dikerjakan; bengkel mengontrol seluruh alur lainnya.
const TRANSISI_VALID: Record<StatusBooking, StatusBooking[]> = {
  MENUNGGU_KONFIRMASI: ["DITERIMA", "DIBATALKAN"],
  DITERIMA: ["DIAGNOSA", "DIBATALKAN"],
  DIAGNOSA: ["PENGERJAAN", "DIBATALKAN"],
  PENGERJAAN: ["QUALITY_CHECK"],
  QUALITY_CHECK: ["SELESAI"],
  SELESAI: [],
  DIBATALKAN: [],
};

const LABEL_STATUS: Record<StatusBooking, string> = {
  MENUNGGU_KONFIRMASI: "Menunggu Konfirmasi",
  DITERIMA: "Diterima",
  DIAGNOSA: "Diagnosa",
  PENGERJAAN: "Pengerjaan",
  QUALITY_CHECK: "Quality Check",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

function labelStatus(s: StatusBooking) {
  return LABEL_STATUS[s] ?? s;
}

@Injectable()
export class BookingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifikasi: NotifikasiService,
  ) {}

  async buat(pengguna: KontekPengguna, dto: DtoBuatBooking) {
    const jadwal = new Date(dto.jadwalServis);
    if (Number.isNaN(jadwal.getTime())) {
      throw new BadRequestException("Format jadwal tidak valid.");
    }
    if (jadwal.getTime() < Date.now()) {
      throw new BadRequestException("Jadwal servis tidak boleh di masa lalu.");
    }

    const kendaraan = await this.prisma.kendaraan.findUnique({
      where: { id: dto.kendaraanId },
      select: { id: true, penggunaId: true },
    });
    if (!kendaraan || kendaraan.penggunaId !== pengguna.id) {
      throw new ForbiddenException("Kendaraan tidak ditemukan untuk pengguna ini.");
    }

    const bengkel = await this.prisma.bengkel.findUnique({
      where: { id: dto.bengkelId },
      select: { id: true, status: true },
    });
    if (!bengkel) {
      throw new NotFoundException("Bengkel tidak ditemukan.");
    }
    if (bengkel.status !== "AKTIF") {
      throw new BadRequestException("Bengkel sedang tidak menerima booking.");
    }

    let estimasiBiaya: Prisma.Decimal | undefined;
    if (dto.layananId) {
      const layanan = await this.prisma.layananBengkel.findUnique({
        where: { id: dto.layananId },
        select: { id: true, bengkelId: true, hargaMinimum: true },
      });
      if (!layanan || layanan.bengkelId !== dto.bengkelId) {
        throw new BadRequestException("Layanan tidak tersedia di bengkel ini.");
      }
      estimasiBiaya = layanan.hargaMinimum;
    }

    const booking = await this.prisma.booking.create({
      data: {
        penggunaId: pengguna.id,
        bengkelId: dto.bengkelId,
        kendaraanId: dto.kendaraanId,
        layananId: dto.layananId,
        jadwalServis: jadwal,
        keluhan: dto.keluhan,
        estimasiBiaya,
      },
      include: {
        bengkel: { select: { id: true, nama: true, alamatLengkap: true, kota: true, pemilikId: true } },
        layanan: { select: { id: true, namaLayanan: true, kategori: true } },
        kendaraan: {
          select: { id: true, merk: true, model: true, tahun: true, platNomor: true },
        },
      },
    });

    // Beritahu pemilik bengkel ada booking baru yang menunggu konfirmasi.
    if (booking.bengkel?.pemilikId) {
      await this.notifikasi.kirim({
        penggunaId: booking.bengkel.pemilikId,
        jenis: JenisNotifikasi.BOOKING,
        judul: "Booking baru menunggu konfirmasi",
        isi: `Booking baru untuk ${booking.kendaraan.merk} ${booking.kendaraan.model} (${booking.kendaraan.platNomor}).`,
        link: `/mitra/booking/${booking.id}`,
      });
    }

    return booking;
  }

  async daftarMilikSaya(pengguna: KontekPengguna) {
    return this.prisma.booking.findMany({
      where: { penggunaId: pengguna.id },
      orderBy: { jadwalServis: "desc" },
      include: {
        bengkel: { select: { id: true, nama: true, kota: true, foto: true } },
        layanan: { select: { id: true, namaLayanan: true } },
        kendaraan: {
          select: { merk: true, model: true, platNomor: true, tahun: true },
        },
      },
    });
  }

  async daftarUntukBengkel(pengguna: KontekPengguna, bengkelId: string) {
    await this.pastikanBolehKelolaBengkel(pengguna, bengkelId);
    return this.prisma.booking.findMany({
      where: { bengkelId },
      orderBy: [{ status: "asc" }, { jadwalServis: "asc" }],
      include: {
        pengguna: { select: { id: true, namaLengkap: true, nomorHp: true } },
        kendaraan: {
          select: { merk: true, model: true, platNomor: true, tahun: true },
        },
        layanan: { select: { id: true, namaLayanan: true } },
        mekanik: { select: { id: true, namaLengkap: true } },
      },
    });
  }

  async daftarUntukMekanik(pengguna: KontekPengguna) {
    if (pengguna.peran !== "MEKANIK") {
      throw new ForbiddenException("Endpoint khusus mekanik.");
    }
    const profil = await this.prisma.mekanik.findFirst({
      where: { penggunaId: pengguna.id },
      select: { id: true },
    });
    if (!profil) {
      throw new NotFoundException(
        "Profil mekanik belum ditautkan ke akun ini.",
      );
    }
    return this.prisma.booking.findMany({
      where: { mekanikId: profil.id },
      orderBy: [{ status: "asc" }, { jadwalServis: "asc" }],
      include: {
        bengkel: { select: { id: true, nama: true } },
        pengguna: { select: { id: true, namaLengkap: true, nomorHp: true } },
        kendaraan: {
          select: { merk: true, model: true, platNomor: true, tahun: true },
        },
        layanan: { select: { id: true, namaLayanan: true } },
      },
    });
  }

  async detail(pengguna: KontekPengguna, id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        bengkel: true,
        layanan: true,
        kendaraan: true,
        pengguna: { select: { id: true, namaLengkap: true, nomorHp: true, email: true } },
      },
    });
    if (!booking) throw new NotFoundException("Booking tidak ditemukan.");

    const milikSendiri = booking.penggunaId === pengguna.id;
    const adminAtauMitra =
      pengguna.peran === "ADMIN" ||
      (pengguna.peran === "PEMILIK_BENGKEL" &&
        (await this.cekKepemilikanBengkel(pengguna.id, booking.bengkelId)));

    if (!milikSendiri && !adminAtauMitra) {
      throw new ForbiddenException("Tidak berhak mengakses booking ini.");
    }
    return booking;
  }

  async ubahStatus(
    pengguna: KontekPengguna,
    id: string,
    dto: DtoUbahStatusBooking,
  ) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        penggunaId: true,
        bengkelId: true,
        mekanikId: true,
      },
    });
    if (!booking) throw new NotFoundException("Booking tidak ditemukan.");

    const milikPelanggan = booking.penggunaId === pengguna.id;
    const mitra =
      pengguna.peran === "PEMILIK_BENGKEL" &&
      (await this.cekKepemilikanBengkel(pengguna.id, booking.bengkelId));
    const admin = pengguna.peran === "ADMIN";
    const mekanik =
      pengguna.peran === "MEKANIK" &&
      booking.mekanikId !== null &&
      (await this.cekMekanikBooking(pengguna.id, booking.mekanikId));

    // Pelanggan hanya boleh membatalkan; mekanik hanya boleh memajukan
    // status pengerjaan (bukan membatalkan).
    if (!mitra && !admin && !mekanik) {
      if (!milikPelanggan || dto.status !== "DIBATALKAN") {
        throw new ForbiddenException("Tidak berhak mengubah status booking.");
      }
    } else if (mekanik && !mitra && !admin) {
      if (dto.status === "DIBATALKAN") {
        throw new ForbiddenException(
          "Mekanik tidak dapat membatalkan booking.",
        );
      }
    }

    const transisiSah = TRANSISI_VALID[booking.status].includes(dto.status);
    if (!transisiSah) {
      throw new BadRequestException(
        `Status ${booking.status} tidak bisa diubah menjadi ${dto.status}.`,
      );
    }

    const diperbarui = await this.prisma.booking.update({
      where: { id },
      data: {
        status: dto.status,
        catatanMekanik: dto.catatanMekanik ?? undefined,
      },
      include: {
        bengkel: { select: { id: true, nama: true, pemilikId: true } },
      },
    });

    // Kirim notifikasi sesuai pihak yang perlu tahu.
    const judulStatus = `Status booking: ${labelStatus(dto.status)}`;
    if (mitra || admin) {
      // Pemilik/admin mengubah status -> beritahu pelanggan.
      await this.notifikasi.kirim({
        penggunaId: booking.penggunaId,
        jenis: JenisNotifikasi.BOOKING,
        judul: judulStatus,
        isi: `Booking Anda di ${diperbarui.bengkel.nama} kini berstatus ${labelStatus(dto.status)}.`,
        link: `/akun/booking`,
      });
    } else if (milikPelanggan && diperbarui.bengkel.pemilikId) {
      // Pelanggan membatalkan -> beritahu pemilik bengkel.
      await this.notifikasi.kirim({
        penggunaId: diperbarui.bengkel.pemilikId,
        jenis: JenisNotifikasi.BOOKING,
        judul: "Booking dibatalkan pelanggan",
        isi: `Pelanggan membatalkan booking di ${diperbarui.bengkel.nama}.`,
        link: `/mitra/booking/${diperbarui.id}`,
      });
    }

    return diperbarui;
  }

  async ubahJadwal(
    pengguna: KontekPengguna,
    id: string,
    dto: DtoUbahJadwalBooking,
  ) {
    const jadwal = new Date(dto.jadwalServis);
    if (Number.isNaN(jadwal.getTime())) {
      throw new BadRequestException("Format jadwal tidak valid.");
    }
    if (jadwal.getTime() < Date.now()) {
      throw new BadRequestException("Jadwal baru tidak boleh di masa lalu.");
    }

    const booking = await this.prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        penggunaId: true,
        bengkelId: true,
        jadwalServis: true,
      },
    });
    if (!booking) throw new NotFoundException("Booking tidak ditemukan.");

    const milikPelanggan = booking.penggunaId === pengguna.id;
    const mitra =
      pengguna.peran === "PEMILIK_BENGKEL" &&
      (await this.cekKepemilikanBengkel(pengguna.id, booking.bengkelId));
    const admin = pengguna.peran === "ADMIN";

    if (!milikPelanggan && !mitra && !admin) {
      throw new ForbiddenException("Tidak berhak mengubah jadwal booking ini.");
    }

    const bolehReschedule: StatusBooking[] = [
      "MENUNGGU_KONFIRMASI",
      "DITERIMA",
    ];
    if (!bolehReschedule.includes(booking.status)) {
      throw new BadRequestException(
        "Jadwal hanya bisa diubah sebelum pengerjaan dimulai.",
      );
    }

    const diperbarui = await this.prisma.booking.update({
      where: { id },
      data: { jadwalServis: jadwal },
      include: {
        bengkel: { select: { id: true, nama: true, pemilikId: true } },
      },
    });

    const jadwalLama = booking.jadwalServis.toISOString();
    const jadwalBaru = jadwal.toISOString();
    const detailAlasan = dto.alasan ? ` Alasan: ${dto.alasan}.` : "";

    if (mitra || admin) {
      await this.notifikasi.kirim({
        penggunaId: booking.penggunaId,
        jenis: JenisNotifikasi.BOOKING,
        judul: "Jadwal booking diubah",
        isi: `Bengkel ${diperbarui.bengkel.nama} mengubah jadwal servis Anda dari ${jadwalLama} menjadi ${jadwalBaru}.${detailAlasan}`,
        link: `/akun/booking`,
      });
    } else if (milikPelanggan && diperbarui.bengkel.pemilikId) {
      await this.notifikasi.kirim({
        penggunaId: diperbarui.bengkel.pemilikId,
        jenis: JenisNotifikasi.BOOKING,
        judul: "Pelanggan mengubah jadwal",
        isi: `Pelanggan mengubah jadwal booking di ${diperbarui.bengkel.nama} ke ${jadwalBaru}.${detailAlasan}`,
        link: `/mitra/booking/${diperbarui.id}`,
      });
    }

    return diperbarui;
  }

  private async cekKepemilikanBengkel(
    penggunaId: string,
    bengkelId: string,
  ): Promise<boolean> {
    const found = await this.prisma.bengkel.findFirst({
      where: { id: bengkelId, pemilikId: penggunaId },
      select: { id: true },
    });
    return Boolean(found);
  }

  private async cekMekanikBooking(
    penggunaId: string,
    mekanikId: string,
  ): Promise<boolean> {
    const found = await this.prisma.mekanik.findFirst({
      where: { id: mekanikId, penggunaId },
      select: { id: true },
    });
    return Boolean(found);
  }

  private async pastikanBolehKelolaBengkel(
    pengguna: KontekPengguna,
    bengkelId: string,
  ) {
    if (pengguna.peran === "ADMIN") return;
    const ok = await this.cekKepemilikanBengkel(pengguna.id, bengkelId);
    if (!ok) {
      throw new ForbiddenException("Anda bukan pemilik bengkel ini.");
    }
  }
}
