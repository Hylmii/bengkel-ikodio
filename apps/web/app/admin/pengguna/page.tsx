"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowLeft, Search } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilDaftarPenggunaAdmin,
  ubahPeranPengguna,
  ubahStatusAktifPengguna,
  GalatApi,
  type PeranPenggunaApi,
} from "../../../src/lib/api";

const SEMUA_PERAN: PeranPenggunaApi[] = [
  "PELANGGAN",
  "PEMILIK_BENGKEL",
  "MEKANIK",
  "ADMIN",
];

export default function HalamanAdminPengguna() {
  const router = useRouter();
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();

  const [peranFilter, setPeranFilter] = useState<PeranPenggunaApi | "">("");
  const [kataKunci, setKataKunci] = useState("");
  const [q, setQ] = useState("");
  const [halaman, setHalaman] = useState(1);

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/admin/pengguna");
      return;
    }
    if (pengguna && pengguna.peran !== "ADMIN") {
      router.replace("/akun");
    }
  }, [sudahMasuk, pengguna, router]);

  const kueri = useQuery({
    queryKey: ["admin", "pengguna", { peranFilter, q, halaman }],
    queryFn: () =>
      ambilDaftarPenggunaAdmin(token!, {
        peran: peranFilter || undefined,
        q: q || undefined,
        halaman,
        perHalaman: 20,
      }),
    enabled: Boolean(token && pengguna?.peran === "ADMIN"),
    placeholderData: (prev) => prev,
  });

  const mutPeran = useMutation({
    mutationFn: (p: { id: string; peran: PeranPenggunaApi }) =>
      ubahPeranPengguna(token!, p.id, p.peran),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "pengguna"] }),
  });

  const mutStatus = useMutation({
    mutationFn: (p: { id: string; aktif: boolean; alasan?: string }) =>
      ubahStatusAktifPengguna(token!, p.id, p.aktif, p.alasan),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "pengguna"] }),
  });

  if (!token || pengguna?.peran !== "ADMIN") {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa akses...
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl uppercase tracking-tight">
            Manajemen Pengguna
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Daftar seluruh akun, filter peran, dan pengaturan peran pengguna.
          </p>
        </div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Panel Admin
        </Link>
      </div>

      <Kartu className="space-y-3 p-4">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setQ(kataKunci.trim());
            setHalaman(1);
          }}
        >
          <div className="flex-1 min-w-[220px]">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-600">
              Cari (nama, email, nomor HP)
            </label>
            <div className="flex items-center gap-2 rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 dark:bg-besi-900">
              <Search className="h-4 w-4 text-besi-500" />
              <input
                type="text"
                value={kataKunci}
                onChange={(e) => setKataKunci(e.target.value)}
                placeholder="ketik lalu tekan Enter"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-600">
              Peran
            </label>
            <select
              value={peranFilter}
              onChange={(e) => {
                setPeranFilter(e.target.value as PeranPenggunaApi | "");
                setHalaman(1);
              }}
              className="rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 text-sm outline-none dark:bg-besi-900"
            >
              <option value="">Semua</option>
              {SEMUA_PERAN.map((p) => (
                <option key={p} value={p}>
                  {p.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <Tombol type="submit" varian="utama" ukuran="sm">
            Terapkan
          </Tombol>
          {(q || peranFilter) && (
            <Tombol
              type="button"
              varian="garis"
              ukuran="sm"
              onClick={() => {
                setKataKunci("");
                setQ("");
                setPeranFilter("");
                setHalaman(1);
              }}
            >
              Reset
            </Tombol>
          )}
        </form>
      </Kartu>

      {kueri.isLoading && <p className="text-sm text-besi-600">Memuat...</p>}

      {mutPeran.isError && (
        <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
          {mutPeran.error instanceof GalatApi
            ? mutPeran.error.message
            : "Gagal mengubah peran."}
        </p>
      )}

      {kueri.data && (
        <Kartu className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-krem-100 text-xs uppercase tracking-wide text-besi-700 dark:bg-besi-900 dark:text-besi-300">
              <tr>
                <th className="px-3 py-2 text-left">Nama</th>
                <th className="px-3 py-2 text-left">Email</th>
                <th className="px-3 py-2 text-left">HP</th>
                <th className="px-3 py-2 text-left">Peran</th>
                <th className="px-3 py-2 text-right">Kendaraan</th>
                <th className="px-3 py-2 text-right">Booking</th>
                <th className="px-3 py-2 text-right">Bengkel</th>
                <th className="px-3 py-2 text-left">Daftar</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {kueri.data.data.map((p) => {
                const milikSendiri = p.id === pengguna.id;
                return (
                  <tr
                    key={p.id}
                    className="border-t border-besi-200 dark:border-besi-800"
                  >
                    <td className="px-3 py-2 font-semibold">{p.namaLengkap}</td>
                    <td className="px-3 py-2 text-besi-700 dark:text-besi-300">
                      {p.email}
                      {p.emailTerverifikasi ? "" : " (belum verifikasi)"}
                    </td>
                    <td className="px-3 py-2 text-besi-700 dark:text-besi-300">
                      {p.nomorHp ?? "-"}
                    </td>
                    <td className="px-3 py-2">
                      <span className="rounded-sm border-tegas border-besi-900 bg-krem-50 px-2 py-0.5 text-xs font-semibold uppercase dark:bg-besi-900">
                        {p.peran.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">{p._count.kendaraan}</td>
                    <td className="px-3 py-2 text-right">{p._count.booking}</td>
                    <td className="px-3 py-2 text-right">{p._count.bengkel}</td>
                    <td className="px-3 py-2 text-besi-600">
                      {new Date(p.dibuatPada).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-3 py-2">
                      {p.statusAktif ? (
                        <span className="rounded-sm border-tegas border-hijau-700 bg-hijau-100 px-2 py-0.5 text-xs font-semibold uppercase text-hijau-800">
                          Aktif
                        </span>
                      ) : (
                        <span
                          className="rounded-sm border-tegas border-pertalite bg-pertalite/10 px-2 py-0.5 text-xs font-semibold uppercase text-pertalite"
                          title={p.alasanNonaktif ?? undefined}
                        >
                          Suspend
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-col gap-2">
                        <select
                        disabled={milikSendiri || mutPeran.isPending}
                        value={p.peran}
                        onChange={(e) => {
                          const peranBaru = e.target
                            .value as PeranPenggunaApi;
                          if (peranBaru === p.peran) return;
                          const ok = window.confirm(
                            `Ubah peran ${p.namaLengkap} menjadi ${peranBaru}?`,
                          );
                          if (!ok) return;
                          mutPeran.mutate({ id: p.id, peran: peranBaru });
                        }}
                        className="rounded-sm border-tegas border-besi-900 bg-krem-50 px-2 py-1 text-xs disabled:opacity-50 dark:bg-besi-900"
                      >
                        {SEMUA_PERAN.map((peran) => (
                          <option key={peran} value={peran}>
                            {peran.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                        <button
                          type="button"
                          disabled={milikSendiri || mutStatus.isPending || p.peran === "ADMIN"}
                          onClick={() => {
                            if (p.statusAktif) {
                              const alasan = globalThis.prompt(
                                `Alasan menonaktifkan ${p.namaLengkap}:`,
                              );
                              if (!alasan?.trim()) return;
                              mutStatus.mutate({
                                id: p.id,
                                aktif: false,
                                alasan: alasan.trim(),
                              });
                            } else if (
                              globalThis.confirm(`Aktifkan kembali ${p.namaLengkap}?`)
                            ) {
                              mutStatus.mutate({ id: p.id, aktif: true });
                            }
                          }}
                          className="rounded-sm border-tegas border-besi-900 bg-krem-50 px-2 py-1 text-xs font-semibold uppercase disabled:opacity-50 dark:bg-besi-900"
                        >
                          {p.statusAktif ? "Suspend" : "Aktifkan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {kueri.data.data.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-3 py-6 text-center text-besi-600"
                  >
                    Tidak ada pengguna yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Kartu>
      )}

      {kueri.data && kueri.data.totalHalaman > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-besi-600">
            Halaman {kueri.data.halaman} dari {kueri.data.totalHalaman} &middot;{" "}
            {kueri.data.total} pengguna
          </p>
          <div className="flex gap-2">
            <Tombol
              varian="garis"
              ukuran="sm"
              disabled={halaman <= 1}
              onClick={() => setHalaman((h) => Math.max(1, h - 1))}
            >
              Sebelumnya
            </Tombol>
            <Tombol
              varian="garis"
              ukuran="sm"
              disabled={halaman >= kueri.data.totalHalaman}
              onClick={() => setHalaman((h) => h + 1)}
            >
              Berikutnya
            </Tombol>
          </div>
        </div>
      )}
    </div>
  );
}
