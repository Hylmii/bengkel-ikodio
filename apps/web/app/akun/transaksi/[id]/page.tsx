"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Copy, Clock, CheckCircle2, XCircle } from "lucide-react";

import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../../src/konteks/sesi";
import {
  ambilDetailTransaksi,
  batalkanTransaksi,
  type MetodePembayaran,
  type StatusPembayaran,
} from "../../../../src/lib/api";

const LABEL_STATUS: Record<StatusPembayaran, string> = {
  MENUNGGU: "Menunggu pembayaran",
  DIBAYAR: "Lunas",
  KEDALUWARSA: "Kedaluwarsa",
  DIBATALKAN: "Dibatalkan",
  REFUND: "Dikembalikan",
};

const LABEL_METODE: Record<MetodePembayaran, string> = {
  TUNAI: "Tunai di bengkel",
  TRANSFER_BANK: "Transfer Bank",
  QRIS: "QRIS",
  VA_BCA: "Virtual Account BCA",
  VA_MANDIRI: "Virtual Account Mandiri",
  VA_BNI: "Virtual Account BNI",
  VA_BRI: "Virtual Account BRI",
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

function HitungMundur({ deadline }: { deadline: string }) {
  const [sisa, setSisa] = useState(() => Date.parse(deadline) - Date.now());
  useEffect(() => {
    const id = setInterval(() => {
      setSisa(Date.parse(deadline) - Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [deadline]);
  if (sisa <= 0) return <span>Kedaluwarsa</span>;
  const jam = Math.floor(sisa / 3_600_000);
  const menit = Math.floor((sisa % 3_600_000) / 60_000);
  const detik = Math.floor((sisa % 60_000) / 1000);
  return (
    <span>
      {jam > 0 ? `${jam} jam ` : ""}
      {menit} menit {detik} detik
    </span>
  );
}

export default function HalamanDetailTransaksi() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { token, sudahMasuk } = gunakanSesi();
  const router = useRouter();
  const qc = useQueryClient();

  useEffect(() => {
    if (!sudahMasuk) router.replace(`/masuk?next=/akun/transaksi/${id}`);
  }, [sudahMasuk, router, id]);

  const kueri = useQuery({
    queryKey: ["transaksi", id],
    queryFn: () => ambilDetailTransaksi(token!, id),
    enabled: Boolean(token && id),
  });

  const mBatal = useMutation({
    mutationFn: () => batalkanTransaksi(token!, id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transaksi", id] });
      qc.invalidateQueries({ queryKey: ["transaksi", "saya"] });
    },
  });

  const trx = kueri.data;

  const items = useMemo(() => trx?.booking?.servisItems ?? [], [trx]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/akun/transaksi">
          <Tombol varian="halus" ukuran="ikon" aria-label="Kembali">
            <ArrowLeft className="h-5 w-5" />
          </Tombol>
        </Link>
        <h1 className="text-2xl font-bold">Detail Invoice</h1>
        <div className="ml-auto">
          <Link href={`/akun/transaksi/${id}/cetak`}>
            <Tombol varian="halus" ukuran="sm">
              Cetak
            </Tombol>
          </Link>
        </div>
      </div>

      {kueri.isLoading ? (
        <p className="text-sm text-besi-600">Memuat...</p>
      ) : !trx ? (
        <p className="text-sm text-bahaya-700">Invoice tidak ditemukan.</p>
      ) : (
        <div className="space-y-4">
          <Kartu className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-besi-500">
                  Nomor Invoice
                </p>
                <p className="text-lg font-semibold">{trx.nomorInvoice}</p>
                <p className="mt-2 text-sm text-besi-700">
                  {trx.booking?.bengkel?.nama}
                </p>
              </div>
              <span
                className={
                  "rounded-md px-3 py-1 text-sm font-medium " +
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
          </Kartu>

          <Kartu className="p-5">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-besi-600">
              Rincian Servis
            </h2>
            <ul className="divide-y divide-besi-200">
              {items.map((it) => (
                <li key={it.id} className="flex justify-between gap-3 py-2 text-sm">
                  <div>
                    <p className="font-medium">{it.namaItem}</p>
                    <p className="text-xs text-besi-600">
                      {it.jenis === "JASA" ? "Jasa" : "Sparepart"} &middot;{" "}
                      {it.kuantitas} x {rupiah(it.hargaSatuan)}
                    </p>
                    {it.catatan ? (
                      <p className="text-xs text-besi-500">{it.catatan}</p>
                    ) : null}
                  </div>
                  <p className="font-semibold">{rupiah(it.subtotal)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t-2 border-besi-900 pt-3">
              <span className="font-semibold">Total Tagihan</span>
              <span className="text-lg font-bold">{rupiah(trx.totalTagihan)}</span>
            </div>
          </Kartu>

          <Kartu className="p-5">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-besi-600">
              Instruksi Pembayaran
            </h2>
            <p className="text-sm">
              Metode: <strong>{LABEL_METODE[trx.metode]}</strong>
            </p>
            {trx.status === "MENUNGGU" && trx.metode !== "TUNAI" && trx.kodeReferensi ? (
              <div className="mt-3 rounded-md border-2 border-besi-900 bg-krem-50 p-3">
                <p className="text-xs text-besi-600">Kode Pembayaran</p>
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-base">{trx.kodeReferensi}</code>
                  <Tombol
                    varian="halus"
                    ukuran="sm"
                    onClick={() =>
                      navigator.clipboard.writeText(trx.kodeReferensi ?? "")
                    }
                  >
                    <Copy className="mr-1 h-4 w-4" /> Salin
                  </Tombol>
                </div>
                {trx.kedaluwarsaPada ? (
                  <p className="mt-2 flex items-center gap-1 text-xs text-besi-600">
                    <Clock className="h-3 w-3" /> Berlaku{" "}
                    <HitungMundur deadline={trx.kedaluwarsaPada} /> lagi
                  </p>
                ) : null}
              </div>
            ) : null}
            {trx.status === "MENUNGGU" && trx.metode === "TUNAI" ? (
              <p className="mt-2 text-sm text-besi-700">
                Bayar langsung di bengkel saat penyerahan kendaraan.
              </p>
            ) : null}
            {trx.status === "DIBAYAR" ? (
              <p className="mt-2 flex items-center gap-1 text-sm text-safety-700">
                <CheckCircle2 className="h-4 w-4" /> Pembayaran diterima
                {trx.tanggalBayar
                  ? ` pada ${new Date(trx.tanggalBayar).toLocaleString("id-ID")}`
                  : ""}
                .
              </p>
            ) : null}
          </Kartu>

          {trx.status === "MENUNGGU" ? (
            <Tombol
              varian="bahaya"
              ukuran="md"
              onClick={() => mBatal.mutate()}
              disabled={mBatal.isPending}
            >
              <XCircle className="mr-1 h-4 w-4" /> Batalkan invoice
            </Tombol>
          ) : null}
        </div>
      )}
    </main>
  );
}
