"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowLeft, Search, Star, Trash2 } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilUlasanAdmin,
  hapusUlasanAdmin,
  GalatApi,
} from "../../../src/lib/api";

export default function HalamanAdminUlasan() {
  const router = useRouter();
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();

  const [kataKunci, setKataKunci] = useState("");
  const [q, setQ] = useState("");
  const [ratingMaks, setRatingMaks] = useState<number | "">(2);
  const [halaman, setHalaman] = useState(1);

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/admin/ulasan");
      return;
    }
    if (pengguna && pengguna.peran !== "ADMIN") {
      router.replace("/akun");
    }
  }, [sudahMasuk, pengguna, router]);

  const kueri = useQuery({
    queryKey: ["admin", "ulasan", { q, ratingMaks, halaman }],
    queryFn: () =>
      ambilUlasanAdmin(token!, {
        q: q || undefined,
        ratingMaks: ratingMaks === "" ? undefined : Number(ratingMaks),
        halaman,
        perHalaman: 20,
      }),
    enabled: Boolean(token && pengguna?.peran === "ADMIN"),
    placeholderData: (prev) => prev,
  });

  const mutHapus = useMutation({
    mutationFn: (id: string) => hapusUlasanAdmin(token!, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "ulasan"] }),
  });

  if (!token || pengguna?.peran !== "ADMIN") {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa akses...
      </div>
    );
  }

  const data = kueri.data;

  return (
    <div className="container mx-auto max-w-6xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl uppercase tracking-tight">
            Moderasi Ulasan
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Pantau ulasan pelanggan, fokus pada rating rendah, dan hapus konten
            yang tidak layak.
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
              Cari (komentar, bengkel, pengguna)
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
              Rating Maks
            </label>
            <select
              value={ratingMaks}
              onChange={(e) => {
                const v = e.target.value;
                setRatingMaks(v === "" ? "" : Number(v));
                setHalaman(1);
              }}
              className="rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 text-sm outline-none dark:bg-besi-900"
            >
              <option value="">Semua</option>
              <option value={1}>1 bintang</option>
              <option value={2}>≤ 2 bintang</option>
              <option value={3}>≤ 3 bintang</option>
              <option value={4}>≤ 4 bintang</option>
            </select>
          </div>
          <Tombol type="submit" varian="sekunder" ukuran="sm">
            Terapkan
          </Tombol>
        </form>
      </Kartu>

      {kueri.isLoading && (
        <p className="text-sm text-besi-600">Memuat ulasan...</p>
      )}
      {kueri.isError && (
        <p className="text-sm text-red-700">
          {kueri.error instanceof GalatApi
            ? kueri.error.message
            : "Gagal memuat ulasan."}
        </p>
      )}

      {data && data.data.length === 0 && (
        <Kartu className="p-6 text-sm text-besi-600">
          Tidak ada ulasan sesuai filter.
        </Kartu>
      )}

      {data && data.data.length > 0 && (
        <div className="space-y-3">
          {data.data.map((u) => (
            <Kartu key={u.id} className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-sm border-tegas border-besi-900 bg-karat-100 px-2 py-0.5 text-xs font-semibold uppercase">
                      <Star className="h-3 w-3" />
                      {u.rating}/5
                    </span>
                    <span className="text-sm font-semibold">
                      {u.bengkel.nama}
                    </span>
                    <span className="text-xs text-besi-600">
                      {u.bengkel.kota}
                    </span>
                  </div>
                  <p className="text-xs text-besi-600">
                    Oleh {u.pengguna.namaLengkap} -{" "}
                    {new Date(u.dibuatPada).toLocaleString("id-ID")}
                  </p>
                </div>
                <Tombol
                  varian="bahaya"
                  ukuran="sm"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Hapus ulasan ini? Tindakan tidak dapat dibatalkan.",
                      )
                    ) {
                      mutHapus.mutate(u.id);
                    }
                  }}
                  disabled={mutHapus.isPending}
                >
                  <Trash2 className="h-3 w-3" />
                  Hapus
                </Tombol>
              </div>
              {u.komentar && (
                <p className="text-sm leading-relaxed text-besi-800 dark:text-besi-200">
                  {u.komentar}
                </p>
              )}
            </Kartu>
          ))}

          <div className="flex items-center justify-between pt-2 text-sm">
            <p className="text-besi-600">
              Halaman {data.halaman} dari {data.totalHalaman} - Total{" "}
              {data.total}
            </p>
            <div className="flex gap-2">
              <Tombol
                varian="garis"
                ukuran="sm"
                disabled={data.halaman <= 1}
                onClick={() => setHalaman((h) => Math.max(1, h - 1))}
              >
                Sebelumnya
              </Tombol>
              <Tombol
                varian="garis"
                ukuran="sm"
                disabled={data.halaman >= data.totalHalaman}
                onClick={() => setHalaman((h) => h + 1)}
              >
                Berikutnya
              </Tombol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
