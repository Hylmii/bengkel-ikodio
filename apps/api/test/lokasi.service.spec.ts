import { describe, it, expect, vi } from "vitest";
import { ForbiddenException, NotFoundException } from "@nestjs/common";

import { LokasiService } from "../src/lokasi/lokasi.service";

function buatPrismaMock(overrides: Partial<Record<string, any>> = {}) {
  const lokasi = {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    delete: vi.fn(),
    ...overrides,
  };
  const $transaction = vi.fn(async (arg: any) => {
    if (typeof arg === "function") {
      return arg({ lokasi });
    }
    return Promise.all(arg);
  });
  return { lokasi, $transaction } as any;
}

const PELANGGAN = { id: "u1", peran: "PELANGGAN" as const };

describe("LokasiService", () => {
  it("detail melempar NotFound bila tidak ada", async () => {
    const prisma = buatPrismaMock();
    prisma.lokasi.findUnique.mockResolvedValue(null);
    const svc = new LokasiService(prisma);
    await expect(svc.detail(PELANGGAN, "x")).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it("detail melempar Forbidden bila bukan pemilik dan bukan ADMIN", async () => {
    const prisma = buatPrismaMock();
    prisma.lokasi.findUnique.mockResolvedValue({
      id: "a1",
      penggunaId: "lain",
    });
    const svc = new LokasiService(prisma);
    await expect(svc.detail(PELANGGAN, "a1")).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it("buat otomatis menandai isUtama bila belum ada alamat utama", async () => {
    const prisma = buatPrismaMock();
    prisma.lokasi.findFirst.mockResolvedValue(null);
    prisma.lokasi.create.mockImplementation(({ data }: any) =>
      Promise.resolve({ id: "a1", ...data }),
    );
    const svc = new LokasiService(prisma);
    const hasil = await svc.buat(PELANGGAN, {
      label: "Rumah",
      alamatLengkap: "Jl. Sudirman 1",
      lintang: -6.2,
      bujur: 106.8,
    });
    expect(prisma.lokasi.create).toHaveBeenCalledOnce();
    expect(hasil.isUtama).toBe(true);
  });

  it("buat dengan isUtama menandai alamat lain non-utama", async () => {
    const prisma = buatPrismaMock();
    prisma.lokasi.create.mockResolvedValue({ id: "a2", isUtama: true });
    const svc = new LokasiService(prisma);
    await svc.buat(PELANGGAN, {
      label: "Kantor",
      alamatLengkap: "Jl. MH Thamrin",
      lintang: -6.2,
      bujur: 106.8,
      isUtama: true,
    });
    expect(prisma.lokasi.updateMany).toHaveBeenCalledWith({
      where: { penggunaId: "u1", isUtama: true },
      data: { isUtama: false },
    });
  });

  it("hapus mempromosikan alamat tertua ketika alamat utama dihapus", async () => {
    const prisma = buatPrismaMock();
    prisma.lokasi.findUnique.mockResolvedValue({
      id: "a1",
      penggunaId: "u1",
      isUtama: true,
    });
    prisma.lokasi.findFirst.mockResolvedValue({ id: "a2" });
    const svc = new LokasiService(prisma);
    const hasil = await svc.hapus(PELANGGAN, "a1");
    expect(prisma.lokasi.delete).toHaveBeenCalledWith({ where: { id: "a1" } });
    expect(prisma.lokasi.update).toHaveBeenCalledWith({
      where: { id: "a2" },
      data: { isUtama: true },
    });
    expect(hasil.sukses).toBe(true);
  });
});
