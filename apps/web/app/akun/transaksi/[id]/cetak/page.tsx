"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { gunakanSesi } from "../../../../../src/konteks/sesi";
import {
  ambilDetailTransaksi,
  type MetodePembayaran,
  type StatusPembayaran,
} from "../../../../../src/lib/api";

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

function rupiah(n: string | number) {
  const v = typeof n === "string" ? Number(n) : n;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(v);
}

export default function HalamanCetakInvoice() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { token, sudahMasuk } = gunakanSesi();

  useEffect(() => {
    if (!sudahMasuk) router.replace(`/masuk?next=/akun/transaksi/${id}/cetak`);
  }, [sudahMasuk, router, id]);

  const kueri = useQuery({
    queryKey: ["transaksi", id],
    queryFn: () => ambilDetailTransaksi(token!, id),
    enabled: Boolean(token && id),
  });

  const trx = kueri.data;
  const items = trx?.booking?.servisItems ?? [];

  return (
    <main className="cetak-area mx-auto max-w-3xl bg-white px-8 py-10 text-besi-900">
      <style>{`
        @page { size: A4; margin: 16mm; }
        @media print {
          html, body { background: white !important; }
          .no-print { display: none !important; }
          .cetak-area { box-shadow: none !important; }
        }
      `}</style>

      <div className="no-print mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-sm font-semibold uppercase tracking-wide text-karat-700 hover:underline"
        >
          Kembali
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-sm border-2 border-besi-900 bg-pertamax px-4 py-2 text-sm font-semibold uppercase tracking-wide text-krem hover:bg-pertamax-700"
        >
          Cetak / Simpan PDF
        </button>
      </div>

      {kueri.isLoading && <p className="text-sm">Memuat...</p>}
      {!kueri.isLoading && !trx && (
        <p className="text-sm">Invoice tidak ditemukan.</p>
      )}

      {trx && (
        <article className="space-y-6">
          <header className="flex items-start justify-between border-b-2 border-besi-900 pb-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-besi-500">
                Invoice
              </p>
              <h1 className="text-2xl font-bold">{trx.nomorInvoice}</h1>
              <p className="mt-1 text-sm">
                Diterbitkan:{" "}
                {new Date(trx.dibuatPada).toLocaleString("id-ID", {
                  dateStyle: "long",
                  timeStyle: "short",
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="font-heading text-xl uppercase">Ikodio Bengkel</p>
              <p className="text-xs text-besi-600">
                Marketplace servis kendaraan
              </p>
              <p className="mt-2 inline-block rounded border border-besi-900 px-2 py-0.5 text-xs font-semibold uppercase">
                {LABEL_STATUS[trx.status]}
              </p>
            </div>
          </header>

          <section className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs uppercase tracking-wide text-besi-500">
                Bengkel
              </p>
              <p className="font-semibold">{trx.booking?.bengkel?.nama}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-besi-500">
                Metode Pembayaran
              </p>
              <p className="font-semibold">{LABEL_METODE[trx.metode]}</p>
              {trx.kodeReferensi && (
                <p className="font-mono text-xs">{trx.kodeReferensi}</p>
              )}
            </div>
          </section>

          <section>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-besi-900 text-left">
                  <th className="py-2 pr-2">Item</th>
                  <th className="py-2 pr-2">Jenis</th>
                  <th className="py-2 pr-2 text-right">Qty</th>
                  <th className="py-2 pr-2 text-right">Harga</th>
                  <th className="py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id} className="border-b border-besi-200">
                    <td className="py-2 pr-2">
                      <p className="font-medium">{it.namaItem}</p>
                      {it.catatan && (
                        <p className="text-xs text-besi-500">{it.catatan}</p>
                      )}
                    </td>
                    <td className="py-2 pr-2 text-xs">
                      {it.jenis === "JASA" ? "Jasa" : "Sparepart"}
                    </td>
                    <td className="py-2 pr-2 text-right">{it.kuantitas}</td>
                    <td className="py-2 pr-2 text-right">
                      {rupiah(it.hargaSatuan)}
                    </td>
                    <td className="py-2 text-right">{rupiah(it.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-besi-900">
                  <td colSpan={4} className="py-3 text-right font-semibold">
                    Total Tagihan
                  </td>
                  <td className="py-3 text-right text-lg font-bold">
                    {rupiah(trx.totalTagihan)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </section>

          {trx.status === "DIBAYAR" && trx.tanggalBayar && (
            <p className="text-sm">
              Pembayaran diterima pada{" "}
              {new Date(trx.tanggalBayar).toLocaleString("id-ID", {
                dateStyle: "long",
                timeStyle: "short",
              })}
              .
            </p>
          )}

          <footer className="border-t border-besi-200 pt-4 text-xs text-besi-600">
            Dokumen ini diterbitkan secara elektronik dan sah tanpa tanda
            tangan. Simpan sebagai bukti transaksi.
          </footer>
        </article>
      )}
    </main>
  );
}
