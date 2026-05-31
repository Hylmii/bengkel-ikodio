"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Bell, CheckCheck, Trash2 } from "lucide-react";

import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilNotifikasi,
  hapusNotifikasi,
  tandaiNotifikasiDibaca,
  tandaiSemuaNotifikasiDibaca,
  type JenisNotifikasi,
  type Notifikasi,
} from "../../../src/lib/api";

const LABEL_JENIS: Record<JenisNotifikasi, string> = {
  BOOKING: "Booking",
  PEMBAYARAN: "Pembayaran",
  ULASAN: "Ulasan",
  PROMO: "Promo",
  SISTEM: "Sistem",
  CHAT: "Chat",
};

export default function HalamanNotifikasi() {
  const { token, sudahMasuk } = gunakanSesi();
  const router = useRouter();
  const qc = useQueryClient();

  useEffect(() => {
    if (!sudahMasuk) router.replace("/masuk?next=/akun/notifikasi");
  }, [sudahMasuk, router]);

  const kueri = useQuery({
    queryKey: ["notifikasi", "halaman"],
    queryFn: () => ambilNotifikasi(token!, { limit: 100 }),
    enabled: Boolean(token),
  });

  const mutBaca = useMutation({
    mutationFn: (id: string) => tandaiNotifikasiDibaca(token!, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifikasi"] }),
  });

  const mutBacaSemua = useMutation({
    mutationFn: () => tandaiSemuaNotifikasiDibaca(token!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifikasi"] }),
  });

  const mutHapus = useMutation({
    mutationFn: (id: string) => hapusNotifikasi(token!, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifikasi"] }),
  });

  return (
    <main className="container mx-auto px-4 py-8">
      <Link
        href="/akun"
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Akun
      </Link>

      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl uppercase tracking-wide">
            Notifikasi
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-300">
            Riwayat aktivitas booking, pembayaran, ulasan, dan informasi sistem.
          </p>
        </div>
        <Tombol
          varian="sekunder"
          ukuran="sm"
          onClick={() => mutBacaSemua.mutate()}
          disabled={mutBacaSemua.isPending}
        >
          <CheckCheck className="mr-1 h-4 w-4" /> Tandai semua dibaca
        </Tombol>
      </div>

      {kueri.isLoading && (
        <p className="text-sm text-besi-600 dark:text-besi-300">Memuat...</p>
      )}

      {kueri.isSuccess && kueri.data.length === 0 && (
        <Kartu className="flex flex-col items-center gap-2 py-12 text-center">
          <Bell className="h-10 w-10 text-besi-400" />
          <p className="font-heading text-lg uppercase">Belum ada notifikasi</p>
          <p className="text-sm text-besi-600 dark:text-besi-300">
            Notifikasi baru akan muncul di sini.
          </p>
        </Kartu>
      )}

      <ul className="flex flex-col gap-3">
        {kueri.data?.map((n) => (
          <BarisNotifikasi
            key={n.id}
            data={n}
            onTandaiBaca={() => mutBaca.mutate(n.id)}
            onHapus={() => mutHapus.mutate(n.id)}
          />
        ))}
      </ul>
    </main>
  );
}

function BarisNotifikasi({
  data,
  onTandaiBaca,
  onHapus,
}: {
  data: Notifikasi;
  onTandaiBaca: () => void;
  onHapus: () => void;
}) {
  return (
    <Kartu
      className={`flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between ${
        data.sudahDibaca ? "opacity-70" : ""
      }`}
    >
      <div className="flex flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border-tegas border-besi-900 bg-safety/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
            {LABEL_JENIS[data.jenis]}
          </span>
          {!data.sudahDibaca && (
            <span className="rounded-sm bg-karat-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-krem">
              Baru
            </span>
          )}
          <span className="text-[11px] uppercase tracking-wide text-besi-500 dark:text-besi-400">
            {new Date(data.dibuatPada).toLocaleString("id-ID")}
          </span>
        </div>
        <p className="font-heading text-base uppercase tracking-wide">
          {data.judul}
        </p>
        <p className="text-sm text-besi-700 dark:text-besi-200">{data.isi}</p>
        {data.link && (
          <Link
            href={data.link}
            className="text-xs font-semibold uppercase tracking-wide text-karat-700 hover:text-karat-800"
          >
            Lihat detail
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2 sm:flex-col sm:items-end">
        {!data.sudahDibaca && (
          <button
            type="button"
            onClick={onTandaiBaca}
            className="text-xs font-semibold uppercase tracking-wide text-besi-700 hover:text-karat-700 dark:text-besi-200"
          >
            Tandai dibaca
          </button>
        )}
        <button
          type="button"
          onClick={onHapus}
          className="text-besi-500 hover:text-bahaya"
          aria-label="Hapus notifikasi"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </Kartu>
  );
}
