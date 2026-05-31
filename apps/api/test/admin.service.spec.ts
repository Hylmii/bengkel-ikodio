import { describe, it, expect, vi } from "vitest";

import { AdminService } from "../src/admin/admin.service";

describe("AdminService.daftarUlasan", () => {
  it("membangun filter rating dan menjalankan transaksi", async () => {
    const ulasanList = [
      {
        id: "u1",
        rating: 1,
        komentar: "buruk",
        dibuatPada: new Date(),
        bengkel: { id: "b1", nama: "Bengkel A", kota: "Jakarta" },
        pengguna: { id: "p1", namaLengkap: "Andi" },
      },
    ];

    const prismaMock = {
      $transaction: vi.fn().mockResolvedValue([1, ulasanList]),
      ulasan: {
        count: vi.fn(),
        findMany: vi.fn(),
      },
    } as any;
    const ulasanServiceMock = { hapus: vi.fn() } as any;

    const svc = new AdminService(prismaMock, ulasanServiceMock);
    const hasil = await svc.daftarUlasan({
      q: "buruk",
      ratingMaks: 2,
      halaman: 1,
      perHalaman: 10,
    });

    expect(prismaMock.$transaction).toHaveBeenCalledOnce();
    expect(hasil.total).toBe(1);
    expect(hasil.data).toHaveLength(1);
    expect(hasil.halaman).toBe(1);
    expect(hasil.totalHalaman).toBe(1);
  });

  it("hapusUlasan mendelegasikan ke UlasanService dengan peran ADMIN", async () => {
    const prismaMock = { $transaction: vi.fn() } as any;
    const hapus = vi.fn().mockResolvedValue({ ok: true });
    const ulasanServiceMock = { hapus } as any;

    const svc = new AdminService(prismaMock, ulasanServiceMock);
    await svc.hapusUlasan("admin-1", "ulasan-9");

    expect(hapus).toHaveBeenCalledWith(
      { id: "admin-1", peran: "ADMIN" },
      "ulasan-9",
    );
  });
});
