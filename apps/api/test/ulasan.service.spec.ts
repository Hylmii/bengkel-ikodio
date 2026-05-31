import { describe, it, expect, vi, beforeEach } from "vitest";

import { UlasanService } from "../src/ulasan/ulasan.service";

function buatService() {
  const prismaMock = {
    ulasan: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    laporanUlasan: {
      upsert: vi.fn(),
    },
  } as never as {
    ulasan: { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
    laporanUlasan: { upsert: ReturnType<typeof vi.fn> };
  };
  const notifikasi = { kirim: vi.fn().mockResolvedValue(undefined) };
  const svc = new UlasanService(
    prismaMock as never,
    notifikasi as never,
  );
  return { svc, prismaMock, notifikasi };
}

describe("UlasanService.balas", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("menolak peran selain PEMILIK_BENGKEL/ADMIN", async () => {
    const { svc } = buatService();
    await expect(
      svc.balas({ id: "p1", peran: "PELANGGAN" }, "u1", "halo"),
    ).rejects.toThrow();
  });

  it("menolak pemilik bengkel yang bukan pemilik ulasan", async () => {
    const { svc, prismaMock } = buatService();
    prismaMock.ulasan.findUnique.mockResolvedValue({
      id: "u1",
      penggunaId: "pel-1",
      bengkelId: "b1",
      bengkel: { nama: "Bengkel A", pemilikId: "pemilik-lain" },
    });
    await expect(
      svc.balas({ id: "pemilik-saya", peran: "PEMILIK_BENGKEL" }, "u1", "halo"),
    ).rejects.toThrow();
  });

  it("menyimpan balasan dan mengirim notifikasi ke pelanggan", async () => {
    const { svc, prismaMock, notifikasi } = buatService();
    prismaMock.ulasan.findUnique.mockResolvedValue({
      id: "u1",
      penggunaId: "pel-1",
      bengkelId: "b1",
      bengkel: { nama: "Bengkel A", pemilikId: "pemilik-saya" },
    });
    prismaMock.ulasan.update.mockResolvedValue({ id: "u1", balasan: "ok" });

    await svc.balas(
      { id: "pemilik-saya", peran: "PEMILIK_BENGKEL" },
      "u1",
      "Terima kasih atas masukan Anda.",
    );

    expect(prismaMock.ulasan.update).toHaveBeenCalledOnce();
    expect(notifikasi.kirim).toHaveBeenCalledWith(
      expect.objectContaining({
        penggunaId: "pel-1",
        jenis: "ULASAN",
      }),
    );
  });
});

describe("UlasanService.lapor", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("menolak alasan terlalu pendek", async () => {
    const { svc } = buatService();
    await expect(
      svc.lapor({ id: "p1", peran: "PELANGGAN" }, "u1", "abc"),
    ).rejects.toThrow();
  });

  it("menolak melaporkan ulasan sendiri", async () => {
    const { svc, prismaMock } = buatService();
    prismaMock.ulasan.findUnique.mockResolvedValue({
      id: "u1",
      penggunaId: "p1",
    });
    await expect(
      svc.lapor({ id: "p1", peran: "PELANGGAN" }, "u1", "kata-kata kasar"),
    ).rejects.toThrow(/sendiri/);
  });

  it("melakukan upsert pada laporanUlasan dengan status MENUNGGU saat update", async () => {
    const { svc, prismaMock } = buatService();
    prismaMock.ulasan.findUnique.mockResolvedValue({
      id: "u1",
      penggunaId: "p2",
    });
    prismaMock.laporanUlasan.upsert.mockResolvedValue({
      id: "lap-1",
      status: "MENUNGGU",
    });
    await svc.lapor({ id: "p1", peran: "PELANGGAN" }, "u1", "Ujaran kebencian");
    expect(prismaMock.laporanUlasan.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { ulasanId_pelaporId: { ulasanId: "u1", pelaporId: "p1" } },
        update: expect.objectContaining({ status: "MENUNGGU" }),
      }),
    );
  });
});
