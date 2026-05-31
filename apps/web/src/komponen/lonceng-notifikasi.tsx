"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { gunakanSesi } from "../konteks/sesi";
import {
  ambilJumlahNotifikasiBelumDibaca,
  ambilNotifikasi,
  tandaiNotifikasiDibaca,
  tandaiSemuaNotifikasiDibaca,
  type Notifikasi,
} from "../lib/api";

function waktuRelatif(iso: string) {
  const detik = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (detik < 60) return `${detik} dtk lalu`;
  const menit = Math.floor(detik / 60);
  if (menit < 60) return `${menit} mnt lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  if (hari < 7) return `${hari} hr lalu`;
  return new Date(iso).toLocaleDateString("id-ID");
}

export function LoncengNotifikasi() {
  const { token, sudahMasuk } = gunakanSesi();
  const [terbuka, setTerbuka] = useState(false);
  const refDropdown = useRef<HTMLDivElement>(null);
  const qc = useQueryClient();

  // Polling sederhana setiap 30 detik. Cukup untuk MVP; ganti ke
  // websocket/SSE kalau volume traffic meningkat.
  const kueriJumlah = useQuery({
    queryKey: ["notifikasi", "jumlah"],
    queryFn: () => ambilJumlahNotifikasiBelumDibaca(token!),
    enabled: sudahMasuk && Boolean(token),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  const kueriDaftar = useQuery({
    queryKey: ["notifikasi", "daftar"],
    queryFn: () => ambilNotifikasi(token!, { limit: 15 }),
    enabled: sudahMasuk && Boolean(token) && terbuka,
  });

  const mutTandai = useMutation({
    mutationFn: (id: string) => tandaiNotifikasiDibaca(token!, id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifikasi"] });
    },
  });

  const mutTandaiSemua = useMutation({
    mutationFn: () => tandaiSemuaNotifikasiDibaca(token!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifikasi"] });
    },
  });

  useEffect(() => {
    if (!terbuka) return;
    function tutupSaatKlikLuar(ev: MouseEvent) {
      if (!refDropdown.current) return;
      if (!refDropdown.current.contains(ev.target as Node)) {
        setTerbuka(false);
      }
    }
    document.addEventListener("mousedown", tutupSaatKlikLuar);
    return () => document.removeEventListener("mousedown", tutupSaatKlikLuar);
  }, [terbuka]);

  if (!sudahMasuk) return null;

  const jumlah = kueriJumlah.data?.jumlah ?? 0;

  return (
    <div className="relative" ref={refDropdown}>
      <button
        type="button"
        onClick={() => setTerbuka((s) => !s)}
        className="relative rounded-sm border-tegas border-besi-900 bg-transparent p-1.5 hover:bg-besi-100 dark:hover:bg-besi-800"
        aria-label="Notifikasi"
        aria-expanded={terbuka}
      >
        <Bell className="h-4 w-4" />
        {jumlah > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-sm border-2 border-besi-900 bg-karat-600 px-1 text-[10px] font-bold leading-none text-krem">
            {jumlah > 99 ? "99+" : jumlah}
          </span>
        )}
      </button>

      {terbuka && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 border-tegas border-besi-900 bg-krem shadow-tegas dark:bg-besi-900 sm:w-96">
          <div className="flex items-center justify-between border-b-2 border-besi-900 px-3 py-2">
            <span className="font-heading text-sm uppercase tracking-wide">
              Notifikasi
            </span>
            <button
              type="button"
              onClick={() => mutTandaiSemua.mutate()}
              disabled={jumlah === 0 || mutTandaiSemua.isPending}
              className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-besi-700 hover:text-karat-700 disabled:opacity-40 dark:text-besi-200"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Tandai semua
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {kueriDaftar.isLoading && (
              <div className="px-3 py-6 text-center text-sm text-besi-600 dark:text-besi-300">
                Memuat...
              </div>
            )}
            {kueriDaftar.isSuccess && kueriDaftar.data.length === 0 && (
              <div className="px-3 py-6 text-center text-sm text-besi-600 dark:text-besi-300">
                Belum ada notifikasi.
              </div>
            )}
            {kueriDaftar.data?.map((n) => (
              <ItemNotifikasi
                key={n.id}
                data={n}
                onKlik={() => {
                  if (!n.sudahDibaca) mutTandai.mutate(n.id);
                  setTerbuka(false);
                }}
              />
            ))}
          </div>

          <div className="border-t-2 border-besi-900 px-3 py-2 text-right">
            <Link
              href="/akun/notifikasi"
              className="text-xs font-semibold uppercase tracking-wide text-karat-700 hover:text-karat-800"
              onClick={() => setTerbuka(false)}
            >
              Lihat semua
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function ItemNotifikasi({
  data,
  onKlik,
}: {
  data: Notifikasi;
  onKlik: () => void;
}) {
  const konten = (
    <div
      className={`flex flex-col gap-1 border-b border-besi-200 px-3 py-2.5 transition hover:bg-besi-50 dark:border-besi-700 dark:hover:bg-besi-800 ${
        data.sudahDibaca ? "opacity-70" : "bg-safety/10"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-semibold text-sm leading-tight">
          {data.judul}
        </span>
        {!data.sudahDibaca && (
          <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-karat-600" />
        )}
      </div>
      <p className="text-xs text-besi-700 dark:text-besi-200">{data.isi}</p>
      <span className="text-[10px] uppercase tracking-wide text-besi-500 dark:text-besi-400">
        {waktuRelatif(data.dibuatPada)}
      </span>
    </div>
  );

  if (data.link) {
    return (
      <Link href={data.link} onClick={onKlik} className="block">
        {konten}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onKlik} className="block w-full text-left">
      {konten}
    </button>
  );
}
