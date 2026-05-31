"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilBengkelMilikSaya,
  ambilStatistikTransaksi,
  GalatApi,
} from "../../../src/lib/api";

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatKunci(kunci: string, rentang: "mingguan" | "bulanan") {
  if (rentang === "mingguan") {
    const d = new Date(kunci);
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
  }
  const [thn, bln] = kunci.split("-");
  const d = new Date(Number(thn), Number(bln) - 1, 1);
  return d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" });
}

export default function HalamanStatistikMitra() {
  const router = useRouter();
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const [bengkelAktif, setBengkelAktif] = useState<string | null>(null);
  const [rentang, setRentang] = useState<"mingguan" | "bulanan">("mingguan");

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/mitra/statistik");
      return;
    }
    if (
      pengguna &&
      pengguna.peran !== "PEMILIK_BENGKEL" &&
      pengguna.peran !== "ADMIN"
    ) {
      router.replace("/akun");
    }
  }, [sudahMasuk, pengguna, router]);

  const qBengkel = useQuery({
    queryKey: ["bengkel-milik-saya"],
    queryFn: () => ambilBengkelMilikSaya(token!),
    enabled: Boolean(token),
  });

  useEffect(() => {
    if (qBengkel.data && qBengkel.data.length > 0 && !bengkelAktif) {
      setBengkelAktif(qBengkel.data[0]!.id);
    }
  }, [qBengkel.data, bengkelAktif]);

  const qStat = useQuery({
    queryKey: ["statistik", bengkelAktif, rentang],
    queryFn: () =>
      ambilStatistikTransaksi(token!, bengkelAktif!, rentang),
    enabled: Boolean(token && bengkelAktif),
  });

  const data = useMemo(() => qStat.data ?? [], [qStat.data]);
  const max = useMemo(
    () => data.reduce((m, t) => Math.max(m, t.pendapatan), 0),
    [data],
  );
  const totalPendapatan = useMemo(
    () => data.reduce((s, t) => s + t.pendapatan, 0),
    [data],
  );
  const totalTransaksi = useMemo(
    () => data.reduce((s, t) => s + t.jumlahTransaksi, 0),
    [data],
  );

  if (!token) {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa sesi...
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl uppercase tracking-tight">
            Statistik Pendapatan
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Tren pendapatan bengkel dari transaksi yang telah dibayar.
          </p>
        </div>
        <Link
          href="/mitra/dashboard"
          className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>
      </div>

      {qBengkel.data && qBengkel.data.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {qBengkel.data.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBengkelAktif(b.id)}
              className={`rounded-sm border-tegas border-besi-900 px-3 py-1.5 text-sm font-semibold uppercase tracking-wide transition ${
                b.id === bengkelAktif
                  ? "bg-besi-900 text-krem"
                  : "bg-white text-besi-900 hover:bg-besi-100 dark:bg-besi-800 dark:text-krem dark:hover:bg-besi-700"
              }`}
            >
              {b.nama}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Tombol
          varian={rentang === "mingguan" ? "utama" : "garis"}
          ukuran="sm"
          onClick={() => setRentang("mingguan")}
        >
          14 Hari
        </Tombol>
        <Tombol
          varian={rentang === "bulanan" ? "utama" : "garis"}
          ukuran="sm"
          onClick={() => setRentang("bulanan")}
        >
          6 Bulan
        </Tombol>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Kartu className="p-4">
          <p className="text-xs uppercase tracking-wide text-besi-600">
            Total Pendapatan
          </p>
          <p className="font-heading text-3xl">
            {formatRupiah(totalPendapatan)}
          </p>
        </Kartu>
        <Kartu className="p-4">
          <p className="text-xs uppercase tracking-wide text-besi-600">
            Jumlah Transaksi
          </p>
          <p className="font-heading text-3xl">{totalTransaksi}</p>
        </Kartu>
      </div>

      <Kartu className="space-y-3 p-4">
        {qStat.isLoading && (
          <p className="text-sm text-besi-600">Memuat statistik...</p>
        )}
        {qStat.isError && (
          <p className="text-sm text-red-700">
            {qStat.error instanceof GalatApi
              ? qStat.error.message
              : "Gagal memuat statistik."}
          </p>
        )}
        {qStat.data && qStat.data.length > 0 && (
          <div className="overflow-x-auto">
            <div className="flex h-56 min-w-[600px] items-end gap-2">
              {data.map((t) => {
                const tinggi = max > 0 ? (t.pendapatan / max) * 100 : 0;
                return (
                  <div
                    key={t.kunci}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <div className="text-[10px] font-semibold text-besi-700">
                      {t.pendapatan > 0 ? formatRupiah(t.pendapatan) : ""}
                    </div>
                    <div
                      className="w-full rounded-t-sm border-tegas border-besi-900 bg-karat-500"
                      style={{ height: `${tinggi}%`, minHeight: "2px" }}
                      title={`${formatKunci(t.kunci, rentang)} - ${formatRupiah(t.pendapatan)} - ${t.jumlahTransaksi} transaksi`}
                    />
                    <div className="text-[10px] uppercase tracking-wide text-besi-600">
                      {formatKunci(t.kunci, rentang)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {qStat.data && qStat.data.length === 0 && (
          <p className="text-sm text-besi-600">
            Belum ada data pada periode ini.
          </p>
        )}
      </Kartu>
    </div>
  );
}
