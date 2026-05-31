"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilLaporanUlasan,
  tindakLaporanUlasan,
  GalatApi,
  type StatusLaporanUlasan,
} from "../../../src/lib/api";

const PILIHAN_STATUS: { nilai: StatusLaporanUlasan | ""; label: string }[] = [
  { nilai: "", label: "Semua" },
  { nilai: "MENUNGGU", label: "Menunggu" },
  { nilai: "DITINJAU", label: "Ditinjau" },
  { nilai: "DITOLAK", label: "Ditolak" },
  { nilai: "DITINDAK", label: "Ditindak" },
];

export default function HalamanAdminLaporanUlasan() {
  const router = useRouter();
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();
  const [status, setStatus] = useState<StatusLaporanUlasan | "">("MENUNGGU");
  const [halaman, setHalaman] = useState(1);

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/admin/laporan-ulasan");
      return;
    }
    if (pengguna && pengguna.peran !== "ADMIN") router.replace("/akun");
  }, [sudahMasuk, pengguna, router]);

  const kueri = useQuery({
    queryKey: ["admin", "laporan-ulasan", { status, halaman }],
    queryFn: () =>
      ambilLaporanUlasan(token!, {
        status: status || undefined,
        halaman,
        perHalaman: 20,
      }),
    enabled: Boolean(token && pengguna?.peran === "ADMIN"),
    placeholderData: (p) => p,
  });

  const mutTindak = useMutation({
    mutationFn: (p: { id: string; tindakan: "TOLAK" | "HAPUS_ULASAN"; catatan?: string }) =>
      tindakLaporanUlasan(token!, p.id, p.tindakan, p.catatan),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["admin", "laporan-ulasan"] }),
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
            Laporan Ulasan
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Tinjau ulasan yang dilaporkan oleh pengguna lain.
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

      <Kartu className="flex flex-wrap items-end gap-3 p-4">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-600">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as StatusLaporanUlasan | "");
              setHalaman(1);
            }}
            className="rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 text-sm dark:bg-besi-900"
          >
            {PILIHAN_STATUS.map((s) => (
              <option key={s.nilai} value={s.nilai}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </Kartu>

      {mutTindak.isError && (
        <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
          {mutTindak.error instanceof GalatApi
            ? mutTindak.error.message
            : "Gagal menindaklanjuti."}
        </p>
      )}

      {kueri.isLoading && <p className="text-sm text-besi-600">Memuat...</p>}

      {kueri.data && (
        <div className="space-y-3">
          {kueri.data.data.map((l) => (
            <Kartu key={l.id} className="space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-besi-600">
                    Bengkel: {l.ulasan.bengkel.nama}
                  </p>
                  <p className="text-sm">
                    Ulasan {l.ulasan.rating}/5 oleh{" "}
                    <strong>{l.ulasan.pengguna.namaLengkap}</strong>
                  </p>
                  {l.ulasan.komentar && (
                    <p className="mt-1 rounded bg-krem-100 p-2 text-sm italic dark:bg-besi-900">
                      &ldquo;{l.ulasan.komentar}&rdquo;
                    </p>
                  )}
                </div>
                <span
                  className={`rounded-sm border-tegas border-besi-900 px-2 py-0.5 text-xs font-semibold uppercase ${
                    l.status === "MENUNGGU"
                      ? "bg-karat-100"
                      : l.status === "DITINDAK"
                        ? "bg-hijau-100"
                        : "bg-krem-50"
                  }`}
                >
                  {l.status}
                </span>
              </div>
              <div className="rounded border-tegas border-besi-200 p-2 text-sm">
                <p className="text-xs uppercase tracking-wide text-besi-500">
                  Dilaporkan {new Date(l.dibuatPada).toLocaleString("id-ID")} oleh{" "}
                  {l.pelapor.namaLengkap}
                </p>
                <p className="mt-1">{l.alasan}</p>
                {l.catatanAdmin && (
                  <p className="mt-1 text-xs text-besi-600">
                    Catatan admin: {l.catatanAdmin}
                  </p>
                )}
              </div>
              {(l.status === "MENUNGGU" || l.status === "DITINJAU") && (
                <div className="flex flex-wrap gap-2">
                  <Tombol
                    varian="utama"
                    ukuran="sm"
                    disabled={mutTindak.isPending}
                    onClick={() => {
                      if (
                        globalThis.confirm(
                          "Hapus ulasan ini? Tindakan tidak dapat dibatalkan.",
                        )
                      ) {
                        mutTindak.mutate({ id: l.id, tindakan: "HAPUS_ULASAN" });
                      }
                    }}
                  >
                    Hapus ulasan
                  </Tombol>
                  <Tombol
                    varian="garis"
                    ukuran="sm"
                    disabled={mutTindak.isPending}
                    onClick={() => {
                      const catatan =
                        globalThis.prompt("Catatan penolakan (opsional):") ?? undefined;
                      mutTindak.mutate({ id: l.id, tindakan: "TOLAK", catatan });
                    }}
                  >
                    Tolak laporan
                  </Tombol>
                </div>
              )}
            </Kartu>
          ))}
          {kueri.data.data.length === 0 && (
            <p className="text-center text-sm text-besi-600">
              Tidak ada laporan yang cocok.
            </p>
          )}
        </div>
      )}

      {kueri.data && kueri.data.totalHalaman > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-besi-600">
            Halaman {kueri.data.halaman} dari {kueri.data.totalHalaman}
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
