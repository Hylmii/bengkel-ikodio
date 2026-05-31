"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Tombol } from "@repo/ui/button";
import { Kartu } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Car, Trash2, ArrowLeft } from "lucide-react";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilKendaraanSaya,
  tambahKendaraan,
  hapusKendaraan,
  ubahServisBerkala,
  GalatApi,
  type JenisKendaraan,
  type Kendaraan,
} from "../../../src/lib/api";

const PILIHAN_JENIS: Array<{ value: JenisKendaraan; label: string }> = [
  { value: "MOTOR", label: "Motor" },
  { value: "MOBIL", label: "Mobil" },
  { value: "TRUK", label: "Truk" },
  { value: "ALAT_BERAT", label: "Alat Berat" },
];

export default function HalamanKendaraan() {
  const router = useRouter();
  const { token, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/akun/kendaraan");
    }
  }, [sudahMasuk, router]);

  const kueri = useQuery({
    queryKey: ["kendaraan-saya"],
    queryFn: () => ambilKendaraanSaya(token!),
    enabled: Boolean(token),
  });

  const [form, setForm] = useState({
    jenis: "MOBIL" as JenisKendaraan,
    merk: "",
    model: "",
    tahun: new Date().getFullYear(),
    platNomor: "",
    warnaKendaraan: "",
  });

  const mutasiBuat = useMutation({
    mutationFn: () => tambahKendaraan(token!, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["kendaraan-saya"] });
      setForm({
        jenis: "MOBIL",
        merk: "",
        model: "",
        tahun: new Date().getFullYear(),
        platNomor: "",
        warnaKendaraan: "",
      });
    },
  });

  const mutasiHapus = useMutation({
    mutationFn: (id: string) => hapusKendaraan(token!, id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["kendaraan-saya"] }),
  });

  if (!token) {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa sesi...
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-4xl uppercase tracking-tight">
            Garasi Saya
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Simpan data kendaraan agar booking servis lebih cepat.
          </p>
        </div>
        <Link
          href="/akun"
          className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>

      <Kartu kuat className="space-y-4 p-6">
        <h2 className="font-heading text-xl uppercase">Tambah Kendaraan</h2>
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            mutasiBuat.mutate();
          }}
        >
          <label className="space-y-1 text-sm">
            <span className="font-medium">Jenis</span>
            <select
              value={form.jenis}
              onChange={(e) =>
                setForm({ ...form, jenis: e.target.value as JenisKendaraan })
              }
              className="block h-10 w-full rounded border border-besi-300 bg-white px-3 text-sm text-besi-900 focus:border-karat-600 focus:outline-none focus:ring-1 focus:ring-karat-600 dark:bg-besi-800 dark:text-krem"
            >
              {PILIHAN_JENIS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Merk</span>
            <Input
              required
              value={form.merk}
              onChange={(e) => setForm({ ...form, merk: e.target.value })}
              placeholder="Toyota"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Model</span>
            <Input
              required
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              placeholder="Avanza Veloz"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Tahun</span>
            <Input
              type="number"
              required
              min={1980}
              max={new Date().getFullYear() + 1}
              value={form.tahun}
              onChange={(e) =>
                setForm({ ...form, tahun: Number(e.target.value) })
              }
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Plat Nomor</span>
            <Input
              required
              value={form.platNomor}
              onChange={(e) =>
                setForm({ ...form, platNomor: e.target.value.toUpperCase() })
              }
              placeholder="B 1234 ABC"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Warna</span>
            <Input
              value={form.warnaKendaraan}
              onChange={(e) =>
                setForm({ ...form, warnaKendaraan: e.target.value })
              }
              placeholder="Silver Metallic"
            />
          </label>

          <div className="sm:col-span-2">
            {mutasiBuat.isError && (
              <p className="mb-3 rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
                {mutasiBuat.error instanceof GalatApi
                  ? mutasiBuat.error.message
                  : "Gagal menyimpan kendaraan."}
              </p>
            )}
            <Tombol
              type="submit"
              varian="utama"
              disabled={mutasiBuat.isPending}
            >
              {mutasiBuat.isPending ? "Menyimpan..." : "Simpan Kendaraan"}
            </Tombol>
          </div>
        </form>
      </Kartu>

      <section className="space-y-3">
        <h2 className="font-heading text-2xl uppercase">Daftar Kendaraan</h2>
        {kueri.isLoading && (
          <p className="text-sm text-besi-600">Memuat...</p>
        )}
        {kueri.data && kueri.data.length === 0 && (
          <Kartu className="p-6 text-sm text-besi-600">
            Belum ada kendaraan terdaftar.
          </Kartu>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {kueri.data?.map((k) => (
            <KartuKendaraan
              key={k.id}
              kendaraan={k}
              token={token}
              onHapus={() => mutasiHapus.mutate(k.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function KartuKendaraan({
  kendaraan,
  token,
  onHapus,
}: Readonly<{
  kendaraan: Kendaraan;
  token: string;
  onHapus: () => void;
}>) {
  const qc = useQueryClient();
  const [buka, setBuka] = useState(false);
  const [form, setForm] = useState({
    kmTerakhir: kendaraan.kmTerakhir ?? 0,
    tanggalServisTerakhir: kendaraan.tanggalServisTerakhir?.slice(0, 10) ?? "",
    intervalServisBulan: kendaraan.intervalServisBulan ?? 6,
  });

  const mutasi = useMutation({
    mutationFn: () =>
      ubahServisBerkala(token, kendaraan.id, {
        kmTerakhir: form.kmTerakhir || undefined,
        tanggalServisTerakhir: form.tanggalServisTerakhir || undefined,
        intervalServisBulan: form.intervalServisBulan || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["kendaraan-saya"] });
      setBuka(false);
    },
  });

  const jadwal = kendaraan.tanggalServisBerikutnya;
  const harusServis = jadwal && new Date(jadwal).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000;

  return (
    <Kartu kuat className="space-y-3 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-sm border-tegas border-besi-900 bg-pertamax">
          <Car className="h-5 w-5 text-krem" />
        </span>
        <div className="flex-1">
          <p className="font-heading text-lg uppercase">
            {kendaraan.merk} {kendaraan.model}
          </p>
          <p className="text-xs text-besi-600 dark:text-besi-400">
            {kendaraan.tahun} &middot; {kendaraan.platNomor}
            {kendaraan.warnaKendaraan ? ` \u00b7 ${kendaraan.warnaKendaraan}` : ""}
          </p>
          {jadwal && (
            <p className={`mt-1 text-xs font-semibold ${harusServis ? "text-pertalite" : "text-besi-600 dark:text-besi-400"}`}>
              Servis berikutnya: {new Date(jadwal).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label="Hapus kendaraan"
          onClick={() => {
            if (
              confirm(
                `Hapus ${kendaraan.merk} ${kendaraan.model} (${kendaraan.platNomor})?`,
              )
            ) {
              onHapus();
            }
          }}
          className="rounded-sm border-tegas border-besi-900 p-1.5 text-pertalite hover:bg-pertalite/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setBuka((v) => !v)}
        className="text-xs font-semibold uppercase tracking-wide text-karat-700 hover:underline"
      >
        {buka ? "Tutup pengaturan servis" : "Atur pengingat servis berkala"}
      </button>

      {buka && (
        <form
          className="grid gap-3 border-t border-besi-200 pt-3 sm:grid-cols-3 dark:border-besi-700"
          onSubmit={(e) => {
            e.preventDefault();
            mutasi.mutate();
          }}
        >
          <label className="space-y-1 text-xs">
            <span className="font-medium">KM terakhir</span>
            <Input
              type="number"
              min={0}
              value={form.kmTerakhir}
              onChange={(e) =>
                setForm({ ...form, kmTerakhir: Number(e.target.value) })
              }
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium">Tgl. servis terakhir</span>
            <Input
              type="date"
              value={form.tanggalServisTerakhir}
              onChange={(e) =>
                setForm({ ...form, tanggalServisTerakhir: e.target.value })
              }
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium">Interval (bulan)</span>
            <Input
              type="number"
              min={1}
              max={36}
              value={form.intervalServisBulan}
              onChange={(e) =>
                setForm({
                  ...form,
                  intervalServisBulan: Number(e.target.value),
                })
              }
            />
          </label>
          <div className="sm:col-span-3">
            <Tombol
              type="submit"
              varian="utama"
              ukuran="sm"
              disabled={mutasi.isPending}
            >
              {mutasi.isPending ? "Menyimpan..." : "Simpan jadwal"}
            </Tombol>
          </div>
        </form>
      )}
    </Kartu>
  );
}
