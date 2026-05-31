import { describe, it, expect, vi, beforeEach } from "vitest";
import { Prisma, StatusBooking, StatusPembayaran, MetodePembayaran } from "@prisma/client";

import { TransaksiService } from "../src/transaksi/transaksi.service";

function buatService() {
  const prisma = {
    booking: { findUnique: vi.fn(), update: vi.fn() },
    transaksi: {
      findUnique: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
      findMany: vi.fn(),
    },
    servisItem: { createMany: vi.fn() },
    $transaction: vi.fn(async (cb: (tx: unknown) => unknown) =>
      cb({
        servisItem: { createMany: vi.fn().mockResolvedValue({ count: 1 }) },
        booking: { update: vi.fn().mockResolvedValue({}) },
        transaksi: {
          create: vi.fn().mockResolvedValue({
            id: "trx-1",
            nomorInvoice: "INV-X",
          }),
        },
      }),
    ),
  };
  const notifikasi = { kirim: vi.fn().mockResolvedValue(undefined) };
  const konfig = { get: vi.fn().mockReturnValue("rahasia") };
  const svc = new TransaksiService(
    prisma as never,
    notifikasi as never,
    konfig as never,
  );
  return { svc, prisma, notifikasi, konfig };
}

describe("TransaksiService.buatInvoice", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("menolak jika booking belum diagnosa", async () => {
    const { svc, prisma } = buatService();
    prisma.booking.findUnique.mockResolvedValue({
      id: "b1",
      status: StatusBooking.MENUNGGU_KONFIRMASI,
      bengkel: { id: "bk", nama: "B", pemilikId: "u1" },
      transaksi: null,
    });
    await expect(
      svc.buatInvoice(
        { id: "u1", peran: "PEMILIK_BENGKEL" },
        {
          bookingId: "b1",
          metode: MetodePembayaran.TUNAI,
          items: [
            { jenis: "JASA", namaItem: "Ganti oli", kuantitas: 1, hargaSatuan: "100000" },
          ],
        } as never,
      ),
    ).rejects.toThrow(/diagnosa/);
  });

  it("menolak jika bukan pemilik bengkel", async () => {
    const { svc, prisma } = buatService();
    prisma.booking.findUnique.mockResolvedValue({
      id: "b1",
      status: StatusBooking.DIAGNOSA,
      bengkel: { id: "bk", nama: "B", pemilikId: "lain" },
      transaksi: null,
    });
    await expect(
      svc.buatInvoice(
        { id: "u1", peran: "PEMILIK_BENGKEL" },
        {
          bookingId: "b1",
          metode: MetodePembayaran.TUNAI,
          items: [
            { jenis: "JASA", namaItem: "X", kuantitas: 1, hargaSatuan: "1000" },
          ],
        } as never,
      ),
    ).rejects.toThrow();
  });
});

describe("TransaksiService.batalkan", () => {
  it("menolak invoice yang sudah dibayar", async () => {
    const { svc, prisma } = buatService();
    prisma.transaksi.findUnique.mockResolvedValue({
      id: "trx",
      status: StatusPembayaran.DIBAYAR,
      booking: { penggunaId: "u1", bengkel: { pemilikId: "u1" } },
    });
    await expect(
      svc.batalkan({ id: "u1", peran: "PELANGGAN" }, "trx"),
    ).rejects.toThrow(/menunggu/);
  });

  it("membatalkan invoice menunggu milik pelanggan", async () => {
    const { svc, prisma } = buatService();
    prisma.transaksi.findUnique.mockResolvedValue({
      id: "trx",
      status: StatusPembayaran.MENUNGGU,
      booking: { penggunaId: "u1", bengkel: { pemilikId: "lain" } },
    });
    prisma.transaksi.update.mockResolvedValue({ id: "trx", status: StatusPembayaran.DIBATALKAN });
    const hasil = await svc.batalkan({ id: "u1", peran: "PELANGGAN" }, "trx");
    expect(hasil.status).toBe(StatusPembayaran.DIBATALKAN);
  });
});

describe("TransaksiService.webhookGateway", () => {
  it("menolak token salah", async () => {
    const { svc } = buatService();
    await expect(
      svc.webhookGateway("salah", {
        kodeReferensi: "ABC",
        status: "DIBAYAR",
      } as never),
    ).rejects.toThrow();
  });

  it("menandai DIBAYAR dan mengirim notifikasi", async () => {
    const { svc, prisma, notifikasi } = buatService();
    prisma.transaksi.findUnique.mockResolvedValue({
      id: "trx",
      nomorInvoice: "INV-1",
      status: StatusPembayaran.MENUNGGU,
      totalTagihan: new Prisma.Decimal(50000),
      booking: { penggunaId: "u-pel" },
    });
    prisma.transaksi.update.mockResolvedValue({
      id: "trx",
      nomorInvoice: "INV-1",
      status: StatusPembayaran.DIBAYAR,
    });
    const hasil = await svc.webhookGateway("rahasia", {
      kodeReferensi: "REF",
      status: "DIBAYAR",
    } as never);
    expect(hasil.sukses).toBe(true);
    expect(notifikasi.kirim).toHaveBeenCalledOnce();
  });

  it("mengabaikan status final yang sudah lewat", async () => {
    const { svc, prisma } = buatService();
    prisma.transaksi.findUnique.mockResolvedValue({
      id: "trx",
      status: StatusPembayaran.DIBAYAR,
      totalTagihan: new Prisma.Decimal(0),
      booking: { penggunaId: "u-pel" },
    });
    const hasil = await svc.webhookGateway("rahasia", {
      kodeReferensi: "REF",
      status: "DIBAYAR",
    } as never);
    expect(hasil.sukses).toBe(true);
    expect(prisma.transaksi.update).not.toHaveBeenCalled();
  });
});
