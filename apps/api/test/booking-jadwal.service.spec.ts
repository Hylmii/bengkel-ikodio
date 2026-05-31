import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";

import { BookingService } from "../src/booking/booking.service";

function buatService(prismaOverrides: any = {}) {
  const prisma: any = {
    booking: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    bengkel: {
      findFirst: vi.fn(),
    },
    ...prismaOverrides,
  };
  const notifikasi: any = { kirim: vi.fn().mockResolvedValue(undefined) };
  const svc = new BookingService(prisma, notifikasi);
  return { svc, prisma, notifikasi };
}

const PELANGGAN = { id: "u1", peran: "PELANGGAN" as const };
const MITRA = { id: "m1", peran: "PEMILIK_BENGKEL" as const };

describe("BookingService.ubahJadwal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-15T08:00:00Z"));
  });

  it("menolak jadwal di masa lalu", async () => {
    const { svc } = buatService();
    await expect(
      svc.ubahJadwal(PELANGGAN, "b1", {
        jadwalServis: "2024-01-01T10:00:00Z",
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("melempar NotFound bila booking tidak ditemukan", async () => {
    const { svc, prisma } = buatService();
    prisma.booking.findUnique.mockResolvedValue(null);
    await expect(
      svc.ubahJadwal(PELANGGAN, "b1", {
        jadwalServis: "2025-02-01T10:00:00Z",
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("melempar Forbidden bila bukan pemilik booking", async () => {
    const { svc, prisma } = buatService();
    prisma.booking.findUnique.mockResolvedValue({
      id: "b1",
      status: "DITERIMA",
      penggunaId: "lain",
      bengkelId: "bk1",
      jadwalServis: new Date("2025-01-20T10:00:00Z"),
    });
    await expect(
      svc.ubahJadwal(PELANGGAN, "b1", {
        jadwalServis: "2025-02-01T10:00:00Z",
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("menolak ubah jadwal saat status pengerjaan", async () => {
    const { svc, prisma } = buatService();
    prisma.booking.findUnique.mockResolvedValue({
      id: "b1",
      status: "PENGERJAAN",
      penggunaId: "u1",
      bengkelId: "bk1",
      jadwalServis: new Date("2025-01-20T10:00:00Z"),
    });
    await expect(
      svc.ubahJadwal(PELANGGAN, "b1", {
        jadwalServis: "2025-02-01T10:00:00Z",
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("memperbarui jadwal dan memberitahu pemilik bengkel", async () => {
    const { svc, prisma, notifikasi } = buatService();
    prisma.booking.findUnique.mockResolvedValue({
      id: "b1",
      status: "DITERIMA",
      penggunaId: "u1",
      bengkelId: "bk1",
      jadwalServis: new Date("2025-01-20T10:00:00Z"),
    });
    prisma.booking.update.mockResolvedValue({
      id: "b1",
      bengkel: { id: "bk1", nama: "Bengkel A", pemilikId: "owner1" },
    });

    await svc.ubahJadwal(PELANGGAN, "b1", {
      jadwalServis: "2025-02-01T10:00:00Z",
      alasan: "Bentrok jadwal",
    });

    expect(prisma.booking.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "b1" },
        data: { jadwalServis: new Date("2025-02-01T10:00:00Z") },
      }),
    );
    expect(notifikasi.kirim).toHaveBeenCalledWith(
      expect.objectContaining({ penggunaId: "owner1" }),
    );
  });

  it("memberitahu pelanggan ketika mitra mengubah jadwal", async () => {
    const { svc, prisma, notifikasi } = buatService();
    prisma.booking.findUnique.mockResolvedValue({
      id: "b1",
      status: "MENUNGGU_KONFIRMASI",
      penggunaId: "u1",
      bengkelId: "bk1",
      jadwalServis: new Date("2025-01-20T10:00:00Z"),
    });
    prisma.bengkel.findFirst.mockResolvedValue({ id: "bk1" });
    prisma.booking.update.mockResolvedValue({
      id: "b1",
      bengkel: { id: "bk1", nama: "Bengkel A", pemilikId: "m1" },
    });

    await svc.ubahJadwal(MITRA, "b1", {
      jadwalServis: "2025-02-05T10:00:00Z",
    });

    expect(notifikasi.kirim).toHaveBeenCalledWith(
      expect.objectContaining({ penggunaId: "u1" }),
    );
  });
});
