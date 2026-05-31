"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Receipt } from "lucide-react";

import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilTransaksiSaya,
  type StatusPembayaran,
  type MetodePembayaran,
} from "../../../src/lib/api";

const LABEL_STATUS: Record<StatusPembayaran, string> = {
  MENUNGGU: "Menunggu pembayaran",
  DIBAYAR: "Lunas",
  KEDALUWARSA: "Kedaluwarsa",
  DIBATALKAN: "Dibatalkan",
  REFUND: "Dikembalikan",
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

function formatRupiah(nilai: string | number) {
  const n = typeof nilai === "string" ? Number(nilai) : nilai;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatTanggal(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HalamanTransaksiSaya() {
  const { token, sudahMasuk } = gunakanSesi();
  const router = useRouter();

  useEffect(() => {
    if (!sudahMasuk) router.replace("/masuk?next=/akun/transaksi");
  }, [sudahMasuk, router]);

  const kueri = useQuery({
    queryKey: ["transaksi", "saya"],
    queryFn: () => ambilTransaksiSaya(token!),
    enabled: Boolean(token),
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/akun">
          <Tombol varian="halus" ukuran="ikon" aria-label="Kembali">
            <ArrowLeft className="h-5 w-5" />
          </Tombol>
        </Link>
        <h1 className="text-2xl font-bold">Transaksi Saya</h1>
      </div>

      {kueri.isLoading ? (
        <p className="text-sm text-besi-600">Memuat...</p>
      ) : kueri.isError ? (
        <p className="text-sm text-bahaya-700">Gagal memuat transaksi.</p>
      ) : !kueri.data || kueri.data.length === 0 ? (
        <Kartu className="p-8 text-center">
          <Receipt className="mx-auto h-10 w-10 text-besi-400" />
          <p className="mt-3 text-besi-700">Belum ada transaksi.</p>
        </Kartu>
      ) : (
        <ul className="space-y-3">
          {kueri.data.map((trx) => (
            <li key={trx.id}>
              <Link href={`/akun/transaksi/${trx.id}`}>
                <Kartu className="p-4 transition hover:border-karat-500">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{trx.nomorInvoice}</p>
                      <p className="text-xs text-besi-600">
                        {trx.booking?.bengkel?.nama ?? "-"}
                      </p>
                      <p className="mt-1 text-xs text-besi-500">
                        {formatTanggal(trx.dibuatPada)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{formatRupiah(trx.totalTagihan)}</p>
                      <p className="text-xs text-besi-600">
                        {LABEL_METODE[trx.metode]}
                      </p>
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
                </Kartu>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
