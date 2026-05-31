import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("argon2", () => ({
  hash: vi.fn().mockResolvedValue("hash-baru"),
  verify: vi.fn(),
  argon2id: 2,
}));

import * as argon2 from "argon2";

import { AuthService } from "../src/auth/auth.service";

interface PenggunaTiruan {
  id: string;
  email: string;
  namaLengkap: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
  kataSandiHash: string;
  statusAktif: boolean;
  alasanNonaktif: string | null;
}

function buatService(opsi: {
  pengguna?: PenggunaTiruan | null;
  hashSukses?: boolean;
}) {
  const findUnique = vi.fn().mockResolvedValue(opsi.pengguna ?? null);
  const prismaMock = {
    pengguna: { findUnique, create: vi.fn() },
  } as never;
  const jwtMock = { sign: vi.fn().mockReturnValue("token-palsu") } as never;
  const konfigMock = { get: vi.fn().mockReturnValue("7d") } as never;
  const svc = new AuthService(prismaMock, jwtMock, konfigMock);
  return { svc, findUnique };
}

describe("AuthService.masuk", () => {
  beforeEach(() => {
    vi.mocked(argon2.verify).mockReset();
  });

  it("menolak ketika email tidak ditemukan", async () => {
    const { svc } = buatService({ pengguna: null });
    await expect(
      svc.masuk({ email: "kosong@mail.test", kataSandi: "rahasia" }),
    ).rejects.toThrow("Email atau kata sandi salah");
  });

  it("menolak ketika kata sandi salah", async () => {
    vi.mocked(argon2.verify).mockResolvedValue(false);
    const { svc } = buatService({
      pengguna: {
        id: "p-1",
        email: "ada@mail.test",
        namaLengkap: "Ada",
        peran: "PELANGGAN",
        kataSandiHash: "hash",
        statusAktif: true,
        alasanNonaktif: null,
      },
    });
    await expect(
      svc.masuk({ email: "ada@mail.test", kataSandi: "salah" }),
    ).rejects.toThrow("Email atau kata sandi salah");
  });

  it("menolak akun yang sudah dinonaktifkan dengan menampilkan alasan", async () => {
    vi.mocked(argon2.verify).mockResolvedValue(true);
    const { svc } = buatService({
      pengguna: {
        id: "p-2",
        email: "blok@mail.test",
        namaLengkap: "Budi",
        peran: "PELANGGAN",
        kataSandiHash: "hash",
        statusAktif: false,
        alasanNonaktif: "Pelanggaran ToS",
      },
    });
    await expect(
      svc.masuk({ email: "blok@mail.test", kataSandi: "benar" }),
    ).rejects.toThrowError(/Pelanggaran ToS/);
  });

  it("menerbitkan token untuk akun aktif", async () => {
    vi.mocked(argon2.verify).mockResolvedValue(true);
    const { svc } = buatService({
      pengguna: {
        id: "p-3",
        email: "ok@mail.test",
        namaLengkap: "Citra",
        peran: "PEMILIK_BENGKEL",
        kataSandiHash: "hash",
        statusAktif: true,
        alasanNonaktif: null,
      },
    });
    const hasil = await svc.masuk({
      email: "ok@mail.test",
      kataSandi: "benar",
    });
    expect(hasil.token).toBe("token-palsu");
    expect(hasil.pengguna.peran).toBe("PEMILIK_BENGKEL");
  });
});
