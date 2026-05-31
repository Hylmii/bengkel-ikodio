import { describe, it, expect, vi } from "vitest";
import { ForbiddenException } from "@nestjs/common";

import { MekanikService } from "../src/mekanik/mekanik.service";

function buatService(opts: { mekanik?: any; counts?: any[] } = {}) {
  const prisma: any = {
    mekanik: { findUnique: vi.fn().mockResolvedValue(opts.mekanik ?? null) },
    bengkel: { findUnique: vi.fn().mockResolvedValue({ pemilikId: "owner1" }) },
    booking: { count: vi.fn(), aggregate: vi.fn() },
    $transaction: vi.fn().mockResolvedValue(opts.counts ?? [0, 0, 0, 0, { _sum: { totalBiaya: null } }]),
  };
  const notifikasi: any = { kirim: vi.fn() };
  return { svc: new MekanikService(prisma, notifikasi), prisma };
}

describe("MekanikService.statistik", () => {
  it("mengembalikan agregat untuk mitra pemilik bengkel", async () => {
    const { svc } = buatService({
      mekanik: {
        id: "mk1",
        bengkelId: "bk1",
        penggunaId: null,
        namaLengkap: "Budi",
        ratingRataRata: 4.5,
        jumlahUlasan: 12,
      },
      counts: [10, 7, 2, 3, { _sum: { totalBiaya: 1500000 } }],
    });
    const hasil = await svc.statistik("mk1", {
      id: "owner1",
      peran: "PEMILIK_BENGKEL",
    });
    expect(hasil).toEqual({
      mekanikId: "mk1",
      namaLengkap: "Budi",
      ratingRataRata: 4.5,
      jumlahUlasan: 12,
      totalBooking: 10,
      bookingSelesai: 7,
      bookingBerjalan: 2,
      bookingBulanIni: 3,
      totalNilaiPengerjaan: 1500000,
    });
  });

  it("mengizinkan mekanik melihat statistik dirinya sendiri", async () => {
    const { svc } = buatService({
      mekanik: {
        id: "mk1",
        bengkelId: "bk1",
        penggunaId: "u1",
        namaLengkap: "Andi",
        ratingRataRata: 0,
        jumlahUlasan: 0,
      },
      counts: [0, 0, 0, 0, { _sum: { totalBiaya: null } }],
    });
    const hasil = await svc.statistik("mk1", { id: "u1", peran: "MEKANIK" });
    expect(hasil.totalNilaiPengerjaan).toBe(0);
  });

  it("menolak mekanik lain mengakses statistik orang lain", async () => {
    const { svc } = buatService({
      mekanik: {
        id: "mk1",
        bengkelId: "bk1",
        penggunaId: "u-orang-lain",
        namaLengkap: "X",
        ratingRataRata: 0,
        jumlahUlasan: 0,
      },
    });
    await expect(
      svc.statistik("mk1", { id: "u1", peran: "MEKANIK" }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
