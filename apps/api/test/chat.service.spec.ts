import { describe, it, expect, vi, beforeEach } from "vitest";
import { StatusChat } from "@prisma/client";

import { ChatService } from "../src/chat/chat.service";

function buatService() {
  const prisma = {
    bengkel: { findUnique: vi.fn() },
    kendaraan: { findUnique: vi.fn() },
    chatKonsultasi: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn(),
    },
    pesanChat: { create: vi.fn() },
    mekanik: { findFirst: vi.fn(), findUnique: vi.fn() },
  };
  const notifikasi = { kirim: vi.fn().mockResolvedValue(undefined) };
  const svc = new ChatService(prisma as never, notifikasi as never);
  return { svc, prisma, notifikasi };
}

describe("ChatService.buat", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("menolak peran selain pelanggan", async () => {
    const { svc } = buatService();
    await expect(
      svc.buat(
        { bengkelId: "b1", pesanAwal: "halo" } as never,
        { id: "u1", peran: "PEMILIK_BENGKEL" },
      ),
    ).rejects.toThrow();
  });

  it("menolak bengkel tidak aktif", async () => {
    const { svc, prisma } = buatService();
    prisma.bengkel.findUnique.mockResolvedValue({
      id: "b1",
      nama: "B",
      pemilikId: "p",
      status: "MENUNGGU_VERIFIKASI",
    });
    await expect(
      svc.buat(
        { bengkelId: "b1", pesanAwal: "halo" } as never,
        { id: "u1", peran: "PELANGGAN" },
      ),
    ).rejects.toThrow(/aktif/);
  });

  it("membuat chat dan mengirim notifikasi ke pemilik", async () => {
    const { svc, prisma, notifikasi } = buatService();
    prisma.bengkel.findUnique.mockResolvedValue({
      id: "b1",
      nama: "B",
      pemilikId: "pem",
      status: "AKTIF",
    });
    prisma.chatKonsultasi.create.mockResolvedValue({ id: "c1" });
    const hasil = await svc.buat(
      { bengkelId: "b1", pesanAwal: "halo  " } as never,
      { id: "u-pel", peran: "PELANGGAN" },
    );
    expect(hasil.id).toBe("c1");
    expect(notifikasi.kirim).toHaveBeenCalledOnce();
  });
});

describe("ChatService.kirimPesan", () => {
  it("menolak jika sesi sudah ditutup", async () => {
    const { svc, prisma } = buatService();
    prisma.chatKonsultasi.findUnique.mockResolvedValue({
      id: "c1",
      pelangganId: "u-pel",
      bengkelId: "b1",
      bengkel: { id: "b1", nama: "B", pemilikId: "pem" },
      mekanik: null,
      status: StatusChat.SELESAI,
    });
    await expect(
      svc.kirimPesan("c1", { isi: "halo" } as never, { id: "u-pel", peran: "PELANGGAN" }),
    ).rejects.toThrow(/ditutup/);
  });

  it("menolak pengguna yang tidak terlibat", async () => {
    const { svc, prisma } = buatService();
    prisma.chatKonsultasi.findUnique.mockResolvedValue({
      id: "c1",
      pelangganId: "u-pel",
      bengkelId: "b1",
      bengkel: { id: "b1", nama: "B", pemilikId: "pem" },
      mekanik: null,
      status: StatusChat.AKTIF,
    });
    await expect(
      svc.kirimPesan("c1", { isi: "halo" } as never, { id: "x", peran: "PELANGGAN" }),
    ).rejects.toThrow();
  });

  it("mengirim notifikasi ke pemilik saat pelanggan membalas", async () => {
    const { svc, prisma, notifikasi } = buatService();
    prisma.chatKonsultasi.findUnique.mockResolvedValue({
      id: "c1",
      pelangganId: "u-pel",
      bengkelId: "b1",
      bengkel: { id: "b1", nama: "B", pemilikId: "pem" },
      mekanik: null,
      status: StatusChat.AKTIF,
    });
    prisma.pesanChat.create.mockResolvedValue({ id: "p1" });
    prisma.chatKonsultasi.update.mockResolvedValue({});
    await svc.kirimPesan(
      "c1",
      { isi: "perlu konsultasi" } as never,
      { id: "u-pel", peran: "PELANGGAN" },
    );
    expect(notifikasi.kirim).toHaveBeenCalledOnce();
    const arg = notifikasi.kirim.mock.calls[0][0];
    expect(arg.penggunaId).toBe("pem");
  });

  it("mengirim notifikasi ke pelanggan saat mitra membalas", async () => {
    const { svc, prisma, notifikasi } = buatService();
    prisma.chatKonsultasi.findUnique.mockResolvedValue({
      id: "c1",
      pelangganId: "u-pel",
      bengkelId: "b1",
      bengkel: { id: "b1", nama: "Bengkel", pemilikId: "pem" },
      mekanik: null,
      status: StatusChat.AKTIF,
    });
    prisma.pesanChat.create.mockResolvedValue({ id: "p1" });
    prisma.chatKonsultasi.update.mockResolvedValue({});
    await svc.kirimPesan(
      "c1",
      { isi: "siap" } as never,
      { id: "pem", peran: "PEMILIK_BENGKEL" },
    );
    const arg = notifikasi.kirim.mock.calls[0][0];
    expect(arg.penggunaId).toBe("u-pel");
  });
});
