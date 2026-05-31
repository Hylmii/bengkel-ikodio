"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, FilePlus2 } from "lucide-react";

import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilBengkelMilikSaya,
  ambilTransaksiBengkel,
  konfirmasiTunaiTransaksi,
  type MetodePembayaran,
  type StatusPembayaran,
} from "../../../src/lib/api";

const LABEL_STATUS: Record<StatusPembayaran, string> = {
  MENUNGGU: "Menunggu",
  DIBAYAR: "Lunas",
  KEDALUWARSA: "Kedaluwarsa",
  DIBATALKAN: "Dibatalkan",
  REFUND: "Refund",
};

const LABEL_METODE: Record<MetodePembayaran, string> = {
  TUNAI: "Tunai",
  TRANSFER_BANK: "Transfer Bank",
  QRIS: "QRIS",
  VA_BCA: "VA BCA",
  VA_MANDIRI: "VA Mandiri",
  VA_BNI: "VA BNI",
  VA_BRI: "VA BRI",
  EWALLET_GOPAY: "GoPay",
  EWALLET_OVO: "OVO",
  EWALLET_DANA: "DANA",
  EWALLET_SHOPEEPAY: "ShopeePay",
  KARTU_KREDIT: "Kartu Kredit",
};

function rupiah(n: string | number) {
  const v = typeof n === "string" ? Number(n) : n;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(v);
}

export default function HalamanTransaksiMitra() {
  const router = useRouter();
  const { token, sudahMasuk, pengguna } = gunakanSesi();
  const qc = useQueryClient();
  const [bengkelAktif, setBengkelAktif] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusPembayaran | "SEMUA">("SEMUA");

  useEffect(() => {
    if (!sudahMasuk) router.replace("/masuk?next=/mitra/transaksi");
    else if (pengguna && pengguna.peran !== "PEMILIK_BENGKEL" && pengguna.peran !== "ADMIN") {
      router.replace("/");
    }
  }, [sudahMasuk, pengguna, router]);

  const kueriBengkel = useQuery({
    queryKey: ["bengkel", "saya"],
    queryFn: () => ambilBengkelMilikSaya(token!),
    enabled: Boolean(token),
  });

  useEffect(() => {
    if (!bengkelAktif && kueriBengkel.data && kueriBengkel.data.length > 0) {
      setBengkelAktif(kueriBengkel.data[0]!.id);
    }
  }, [kueriBengkel.data, bengkelAktif]);

  const kueriTrx = useQuery({
    queryKey: ["transaksi", "bengkel", bengkelAktif],
    queryFn: () => ambilTransaksiBengkel(token!, bengkelAktif!),
    enabled: Boolean(token && bengkelAktif),
  });

  const mKonfirmasi = useMutation({
    mutationFn: (id: string) => konfirmasiTunaiTransaksi(token!, id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transaksi", "bengkel", bengkelAktif] });
    },
  });

  const dataFilter = (kueriTrx.data ?? []).filter((t) =>
    filter === "SEMUA" ? true : t.status === filter,
  );

  const totalLunas = (kueriTrx.data ?? [])
    .filter((t) => t.status === "DIBAYAR")
    .reduce((acc, t) => acc + Number(t.totalDibayar), 0);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/mitra/dashboard">
          <Tombol varian="halus" ukuran="ikon" aria-label="Kembali">
            <ArrowLeft className="h-5 w-5" />
          </Tombol>
        </Link>
        <h1 className="text-2xl font-bold">Transaksi Bengkel</h1>
      </div>

      {kueriBengkel.data && kueriBengkel.data.length > 1 ? (
        <div className="mb-4">
          <label className="text-xs font-medium uppercase tracking-wide text-besi-600">
            Bengkel
          </label>
          <select
            className="mt-1 w-full rounded-md border-2 border-besi-900 bg-white px-3 py-2"
            value={bengkelAktif ?? ""}
            onChange={(e) => setBengkelAktif(e.target.value)}
          >
            {kueriBengkel.data.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nama}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <Kartu className="mb-4 p-4">
        <p className="text-xs uppercase tracking-wide text-besi-600">
          Total diterima (lunas)
        </p>
        <p className="text-2xl font-bold">{rupiah(totalLunas)}</p>
      </Kartu>

      <div className="mb-4 flex flex-wrap gap-2">
        {(["SEMUA", "MENUNGGU", "DIBAYAR", "KEDALUWARSA", "DIBATALKAN"] as const).map(
          (f) => (
            <Tombol
              key={f}
              varian={filter === f ? "utama" : "halus"}
              ukuran="sm"
              onClick={() => setFilter(f)}
            >
              {f === "SEMUA" ? "Semua" : LABEL_STATUS[f as StatusPembayaran]}
            </Tombol>
          ),
        )}
      </div>

      {kueriTrx.isLoading ? (
        <p className="text-sm text-besi-600">Memuat...</p>
      ) : dataFilter.length === 0 ? (
        <Kartu className="p-6 text-center text-sm text-besi-600">
          Belum ada transaksi pada filter ini.
        </Kartu>
      ) : (
        <ul className="space-y-3">
          {dataFilter.map((trx) => (
            <li key={trx.id}>
              <Kartu className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{trx.nomorInvoice}</p>
                    <p className="text-xs text-besi-600">
                      {trx.booking?.pengguna?.namaLengkap ?? "-"} &middot;{" "}
                      {LABEL_METODE[trx.metode]}
                    </p>
                    <p className="text-xs text-besi-500">
                      {new Date(trx.dibuatPada).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{rupiah(trx.totalTagihan)}</p>
                    <span
                      className={
                        "mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-medium " +
                        (trx.status === "DIBAYAR"
                          ? "bg-safety-100 text-safety-800"
                          : trx.status === "MENUNGGU"
                            ? "bg-pertamax-100 text-pertamax-800"
                            : "bg-besi-100 text-besi-700")
                      }
                    >
                      {LABEL_STATUS[trx.status]}
                    </span>
                  </div>
                </div>
                {trx.status === "MENUNGGU" && trx.metode === "TUNAI" ? (
                  <div className="mt-3 flex justify-end">
                    <Tombol
                      varian="utama"
                      ukuran="sm"
                      onClick={() => mKonfirmasi.mutate(trx.id)}
                      disabled={mKonfirmasi.isPending}
                    >
                      <CheckCircle2 className="mr-1 h-4 w-4" />
                      Konfirmasi pembayaran tunai
                    </Tombol>
                  </div>
                ) : null}
              </Kartu>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6">
        <Link href="/mitra/dashboard">
          <Tombol varian="sekunder" ukuran="md">
            <FilePlus2 className="mr-1 h-4 w-4" />
            Buat invoice baru dari booking
          </Tombol>
        </Link>
      </div>
    </main>
  );
}
