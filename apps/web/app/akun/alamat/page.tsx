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
import { ArrowLeft, MapPin, Star, Trash2 } from "lucide-react";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilAlamatSaya,
  GalatApi,
  hapusAlamat,
  jadikanAlamatUtama,
  tambahAlamat,
  type BuatAlamatDTO,
} from "../../../src/lib/api";

const FORM_AWAL: BuatAlamatDTO = {
  label: "",
  alamatLengkap: "",
  provinsi: "",
  kota: "",
  kecamatan: "",
  kodePos: "",
  lintang: -6.2,
  bujur: 106.8167,
  catatan: "",
  isUtama: false,
};

export default function HalamanAlamat() {
  const router = useRouter();
  const { token, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();

  useEffect(() => {
    if (!sudahMasuk) router.replace("/masuk?tujuan=/akun/alamat");
  }, [sudahMasuk, router]);

  const kueri = useQuery({
    queryKey: ["alamat-saya"],
    queryFn: () => ambilAlamatSaya(token!),
    enabled: Boolean(token),
  });

  const [form, setForm] = useState<BuatAlamatDTO>(FORM_AWAL);

  const mutBuat = useMutation({
    mutationFn: () =>
      tambahAlamat(token!, {
        ...form,
        provinsi: form.provinsi?.trim() || undefined,
        kota: form.kota?.trim() || undefined,
        kecamatan: form.kecamatan?.trim() || undefined,
        kodePos: form.kodePos?.trim() || undefined,
        catatan: form.catatan?.trim() || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alamat-saya"] });
      setForm(FORM_AWAL);
    },
  });

  const mutHapus = useMutation({
    mutationFn: (id: string) => hapusAlamat(token!, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alamat-saya"] }),
  });

  const mutUtama = useMutation({
    mutationFn: (id: string) => jadikanAlamatUtama(token!, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alamat-saya"] }),
  });

  function ambilLokasiBrowser() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      alert("Browser tidak mendukung geolokasi.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          lintang: Number(pos.coords.latitude.toFixed(6)),
          bujur: Number(pos.coords.longitude.toFixed(6)),
        }));
      },
      () => alert("Tidak bisa mengambil lokasi saat ini."),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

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
            Alamat Saya
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Simpan alamat rumah / kantor untuk servis on-site.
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
        <h2 className="font-heading text-xl uppercase">Tambah Alamat</h2>
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            mutBuat.mutate();
          }}
        >
          <label className="space-y-1 text-sm">
            <span className="font-medium">Label</span>
            <Input
              required
              maxLength={60}
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="Rumah / Kantor / Workshop"
            />
          </label>
          <label className="space-y-1 text-sm sm:col-span-2">
            <span className="font-medium">Alamat lengkap</span>
            <Input
              required
              minLength={5}
              maxLength={500}
              value={form.alamatLengkap}
              onChange={(e) =>
                setForm({ ...form, alamatLengkap: e.target.value })
              }
              placeholder="Jl. Sudirman No. 1, RT 01/02"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Provinsi</span>
            <Input
              value={form.provinsi ?? ""}
              onChange={(e) => setForm({ ...form, provinsi: e.target.value })}
              placeholder="DKI Jakarta"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Kota</span>
            <Input
              value={form.kota ?? ""}
              onChange={(e) => setForm({ ...form, kota: e.target.value })}
              placeholder="Jakarta Pusat"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Kecamatan</span>
            <Input
              value={form.kecamatan ?? ""}
              onChange={(e) => setForm({ ...form, kecamatan: e.target.value })}
              placeholder="Tanah Abang"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Kode pos</span>
            <Input
              maxLength={10}
              value={form.kodePos ?? ""}
              onChange={(e) => setForm({ ...form, kodePos: e.target.value })}
              placeholder="10220"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Lintang</span>
            <Input
              type="number"
              step="0.000001"
              required
              value={form.lintang}
              onChange={(e) =>
                setForm({ ...form, lintang: Number(e.target.value) })
              }
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Bujur</span>
            <Input
              type="number"
              step="0.000001"
              required
              value={form.bujur}
              onChange={(e) =>
                setForm({ ...form, bujur: Number(e.target.value) })
              }
            />
          </label>
          <label className="space-y-1 text-sm sm:col-span-2">
            <span className="font-medium">Catatan (opsional)</span>
            <Input
              maxLength={500}
              value={form.catatan ?? ""}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              placeholder="Patokan, akses parkir, jam tersedia, dll."
            />
          </label>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={Boolean(form.isUtama)}
              onChange={(e) =>
                setForm({ ...form, isUtama: e.target.checked })
              }
            />
            <span>Jadikan alamat utama</span>
          </label>

          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Tombol type="submit" varian="utama" disabled={mutBuat.isPending}>
              {mutBuat.isPending ? "Menyimpan..." : "Simpan Alamat"}
            </Tombol>
            <Tombol
              type="button"
              varian="garis"
              onClick={ambilLokasiBrowser}
            >
              Gunakan Lokasi Saya
            </Tombol>
          </div>

          {mutBuat.isError && (
            <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite sm:col-span-2">
              {mutBuat.error instanceof GalatApi
                ? mutBuat.error.message
                : "Gagal menyimpan alamat."}
            </p>
          )}
        </form>
      </Kartu>

      <section className="space-y-3">
        <h2 className="font-heading text-2xl uppercase">Daftar Alamat</h2>
        {kueri.isLoading && <p className="text-sm text-besi-600">Memuat...</p>}
        {kueri.data && kueri.data.length === 0 && (
          <Kartu className="p-6 text-sm text-besi-600">
            Belum ada alamat tersimpan.
          </Kartu>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {kueri.data?.map((a) => (
            <Kartu key={a.id} kuat className="flex items-start gap-3 p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-sm border-tegas border-besi-900 bg-pertamax">
                <MapPin className="h-5 w-5 text-krem" />
              </span>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-heading text-lg uppercase">{a.label}</p>
                  {a.isUtama && (
                    <span className="rounded-sm border-tegas border-besi-900 bg-safety-200 px-1.5 py-0.5 text-[10px] font-bold uppercase">
                      Utama
                    </span>
                  )}
                </div>
                <p className="text-xs text-besi-600 dark:text-besi-400">
                  {a.alamatLengkap}
                </p>
                <p className="text-[11px] text-besi-500">
                  {[a.kecamatan, a.kota, a.provinsi, a.kodePos]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p className="text-[11px] text-besi-500">
                  {a.lintang.toFixed(5)}, {a.bujur.toFixed(5)}
                </p>
                {a.catatan && (
                  <p className="text-[11px] italic text-besi-500">
                    {a.catatan}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-1">
                {!a.isUtama && (
                  <button
                    type="button"
                    aria-label="Jadikan utama"
                    onClick={() => mutUtama.mutate(a.id)}
                    className="rounded-sm border-tegas border-besi-900 p-1.5 text-karat-700 hover:bg-karat-100"
                  >
                    <Star className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Hapus alamat"
                  onClick={() => {
                    if (confirm(`Hapus alamat "${a.label}"?`)) {
                      mutHapus.mutate(a.id);
                    }
                  }}
                  className="rounded-sm border-tegas border-besi-900 p-1.5 text-pertalite hover:bg-pertalite/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Kartu>
          ))}
        </div>
      </section>
    </div>
  );
}
