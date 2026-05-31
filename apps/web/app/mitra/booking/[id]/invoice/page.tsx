"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../../../src/konteks/sesi";
import {
  buatInvoice,
  GalatApi,
  type ItemInvoiceDTO,
  type MetodePembayaran,
} from "../../../../../src/lib/api";

interface BarisItem {
  jenis: "JASA" | "SPAREPART";
  namaItem: string;
  kuantitas: number;
  hargaSatuan: string;
  catatan: string;
}

const METODE_TERSEDIA: { nilai: MetodePembayaran; label: string }[] = [
  { nilai: "TUNAI", label: "Tunai di bengkel" },
  { nilai: "TRANSFER_BANK", label: "Transfer Bank" },
  { nilai: "QRIS", label: "QRIS" },
  { nilai: "VA_BCA", label: "VA BCA" },
  { nilai: "VA_MANDIRI", label: "VA Mandiri" },
  { nilai: "VA_BNI", label: "VA BNI" },
  { nilai: "VA_BRI", label: "VA BRI" },
  { nilai: "EWALLET_GOPAY", label: "GoPay" },
  { nilai: "EWALLET_OVO", label: "OVO" },
  { nilai: "EWALLET_DANA", label: "DANA" },
  { nilai: "EWALLET_SHOPEEPAY", label: "ShopeePay" },
  { nilai: "KARTU_KREDIT", label: "Kartu Kredit" },
];

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function HalamanBuatInvoice() {
  const params = useParams<{ id: string }>();
  const bookingId = params.id;
  const router = useRouter();
  const { token } = gunakanSesi();

  const [metode, setMetode] = useState<MetodePembayaran>("TUNAI");
  const [items, setItems] = useState<BarisItem[]>([
    { jenis: "JASA", namaItem: "", kuantitas: 1, hargaSatuan: "", catatan: "" },
  ]);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);

  const total = items.reduce(
    (acc, it) => acc + (Number(it.hargaSatuan) || 0) * (it.kuantitas || 0),
    0,
  );

  function ubahBaris<K extends keyof BarisItem>(
    indeks: number,
    key: K,
    nilai: BarisItem[K],
  ) {
    setItems((arr) =>
      arr.map((it, i) => (i === indeks ? { ...it, [key]: nilai } : it)),
    );
  }

  function tambahBaris() {
    setItems((arr) => [
      ...arr,
      { jenis: "JASA", namaItem: "", kuantitas: 1, hargaSatuan: "", catatan: "" },
    ]);
  }

  function hapusBaris(indeks: number) {
    setItems((arr) => (arr.length > 1 ? arr.filter((_, i) => i !== indeks) : arr));
  }

  const mTerbit = useMutation({
    mutationFn: () => {
      const payload: ItemInvoiceDTO[] = items.map((it) => ({
        jenis: it.jenis,
        namaItem: it.namaItem.trim(),
        kuantitas: it.kuantitas,
        hargaSatuan: it.hargaSatuan.trim(),
        catatan: it.catatan.trim() ? it.catatan.trim() : undefined,
      }));
      return buatInvoice(token!, { bookingId, metode, items: payload });
    },
    onSuccess: () => {
      router.replace(`/mitra/transaksi`);
    },
    onError: (err) => {
      setPesanGalat(err instanceof GalatApi ? err.message : "Gagal menerbitkan invoice");
    },
  });

  function kirim() {
    setPesanGalat(null);
    for (const it of items) {
      if (!it.namaItem.trim()) {
        setPesanGalat("Nama item tidak boleh kosong");
        return;
      }
      if (!it.hargaSatuan.trim() || Number(it.hargaSatuan) < 0) {
        setPesanGalat("Harga satuan tidak valid");
        return;
      }
      if (it.kuantitas < 1) {
        setPesanGalat("Kuantitas minimal 1");
        return;
      }
    }
    mTerbit.mutate();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/mitra/dashboard">
          <Tombol varian="halus" ukuran="ikon" aria-label="Kembali">
            <ArrowLeft className="h-5 w-5" />
          </Tombol>
        </Link>
        <h1 className="text-2xl font-bold">Terbitkan Invoice</h1>
      </div>

      <Kartu className="mb-4 p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-besi-600">
          Rincian Servis
        </h2>
        <div className="space-y-4">
          {items.map((it, i) => (
            <div
              key={i}
              className="rounded-md border-2 border-besi-200 p-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
                <div className="sm:col-span-2">
                  <label className="text-xs text-besi-600">Jenis</label>
                  <select
                    className="mt-1 w-full rounded-md border-2 border-besi-900 bg-white px-2 py-1.5 text-sm"
                    value={it.jenis}
                    onChange={(e) =>
                      ubahBaris(i, "jenis", e.target.value as "JASA" | "SPAREPART")
                    }
                  >
                    <option value="JASA">Jasa</option>
                    <option value="SPAREPART">Sparepart</option>
                  </select>
                </div>
                <div className="sm:col-span-4">
                  <label className="text-xs text-besi-600">Nama item</label>
                  <input
                    className="mt-1 w-full rounded-md border-2 border-besi-900 px-2 py-1.5 text-sm"
                    value={it.namaItem}
                    onChange={(e) => ubahBaris(i, "namaItem", e.target.value)}
                    placeholder="Contoh: Ganti oli mesin"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-besi-600">Kuantitas</label>
                  <input
                    type="number"
                    min={1}
                    className="mt-1 w-full rounded-md border-2 border-besi-900 px-2 py-1.5 text-sm"
                    value={it.kuantitas}
                    onChange={(e) =>
                      ubahBaris(i, "kuantitas", Math.max(1, Number(e.target.value) || 1))
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-besi-600">Harga satuan (Rp)</label>
                  <input
                    inputMode="numeric"
                    className="mt-1 w-full rounded-md border-2 border-besi-900 px-2 py-1.5 text-sm"
                    value={it.hargaSatuan}
                    onChange={(e) =>
                      ubahBaris(i, "hargaSatuan", e.target.value.replace(/[^0-9.]/g, ""))
                    }
                    placeholder="65000"
                  />
                </div>
                <div className="sm:col-span-2 flex items-end justify-between gap-2">
                  <div className="text-right text-sm">
                    <p className="text-xs text-besi-600">Subtotal</p>
                    <p className="font-semibold">
                      {rupiah((Number(it.hargaSatuan) || 0) * (it.kuantitas || 0))}
                    </p>
                  </div>
                  {items.length > 1 ? (
                    <Tombol
                      varian="bahaya"
                      ukuran="ikon"
                      aria-label="Hapus baris"
                      onClick={() => hapusBaris(i)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Tombol>
                  ) : null}
                </div>
                <div className="sm:col-span-6">
                  <label className="text-xs text-besi-600">Catatan (opsional)</label>
                  <input
                    className="mt-1 w-full rounded-md border-2 border-besi-900 px-2 py-1.5 text-sm"
                    value={it.catatan}
                    onChange={(e) => ubahBaris(i, "catatan", e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Tombol varian="sekunder" ukuran="sm" onClick={tambahBaris}>
            <Plus className="mr-1 h-4 w-4" /> Tambah baris
          </Tombol>
        </div>
      </Kartu>

      <Kartu className="mb-4 p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-besi-600">
          Metode Pembayaran
        </h2>
        <select
          className="w-full rounded-md border-2 border-besi-900 bg-white px-3 py-2"
          value={metode}
          onChange={(e) => setMetode(e.target.value as MetodePembayaran)}
        >
          {METODE_TERSEDIA.map((m) => (
            <option key={m.nilai} value={m.nilai}>
              {m.label}
            </option>
          ))}
        </select>
      </Kartu>

      <Kartu className="mb-4 p-5">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Total Tagihan</span>
          <span className="text-xl font-bold">{rupiah(total)}</span>
        </div>
      </Kartu>

      {pesanGalat ? (
        <p className="mb-3 text-sm text-bahaya-700">{pesanGalat}</p>
      ) : null}

      <div className="flex justify-end gap-2">
        <Link href="/mitra/dashboard">
          <Tombol varian="halus" ukuran="md">
            Batal
          </Tombol>
        </Link>
        <Tombol
          varian="utama"
          ukuran="md"
          onClick={kirim}
          disabled={mTerbit.isPending}
        >
          {mTerbit.isPending ? "Menerbitkan..." : "Terbitkan Invoice"}
        </Tombol>
      </div>
    </main>
  );
}
