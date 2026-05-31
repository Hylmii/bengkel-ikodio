"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";
import { Input } from "@repo/ui/input";

import { gunakanSesi } from "../../../src/konteks/sesi";
import { gunakanNotifikasi } from "../../../src/konteks/notifikasi";
import {
  daftarkanBengkel,
  GalatApi,
  type DaftarBengkelDTO,
} from "../../../src/lib/api";

const HARI = [
  "senin",
  "selasa",
  "rabu",
  "kamis",
  "jumat",
  "sabtu",
  "minggu",
] as const;

const SPESIALISASI: DaftarBengkelDTO["spesialisasi"][] = [
  "MOTOR",
  "MOBIL",
  "TRUK",
  "ALAT_BERAT",
  "UMUM",
];

const SERTIFIKASI: NonNullable<DaftarBengkelDTO["sertifikasi"]>[] = [
  "UMUM",
  "RESMI_ATPM",
  "SPESIALIS",
];

interface BarisJam {
  hari: (typeof HARI)[number];
  buka: string;
  tutup: string;
}

function jamDefault(): BarisJam[] {
  return HARI.map((h) => ({
    hari: h,
    buka: h === "minggu" ? "" : "08:00",
    tutup: h === "minggu" ? "" : "17:00",
  }));
}

export default function HalamanDaftarMitra() {
  const router = useRouter();
  const { token, sudahMasuk } = gunakanSesi();
  const { tampilkan } = gunakanNotifikasi();

  const [form, setForm] = useState({
    nama: "",
    deskripsi: "",
    alamatLengkap: "",
    provinsi: "",
    kota: "",
    kecamatan: "",
    kodePos: "",
    lintang: "",
    bujur: "",
    nomorTelepon: "",
    spesialisasi: "MOBIL" as DaftarBengkelDTO["spesialisasi"],
    sertifikasi: "UMUM" as NonNullable<DaftarBengkelDTO["sertifikasi"]>,
  });
  const [jam, setJam] = useState<BarisJam[]>(jamDefault());

  useEffect(() => {
    if (!sudahMasuk) router.replace("/masuk?tujuan=/mitra/daftar");
  }, [sudahMasuk, router]);

  const mutasi = useMutation({
    mutationFn: () => {
      const jamOperasional = jam.reduce<DaftarBengkelDTO["jamOperasional"]>(
        (akum, baris) => {
          if (baris.buka && baris.tutup) {
            akum[baris.hari] = { buka: baris.buka, tutup: baris.tutup };
          }
          return akum;
        },
        {},
      );
      const payload: DaftarBengkelDTO = {
        nama: form.nama.trim(),
        deskripsi: form.deskripsi.trim() || undefined,
        alamatLengkap: form.alamatLengkap.trim(),
        provinsi: form.provinsi.trim(),
        kota: form.kota.trim(),
        kecamatan: form.kecamatan.trim() || undefined,
        kodePos: form.kodePos.trim() || undefined,
        lintang: Number(form.lintang),
        bujur: Number(form.bujur),
        nomorTelepon: form.nomorTelepon.trim(),
        spesialisasi: form.spesialisasi,
        sertifikasi: form.sertifikasi,
        jamOperasional,
      };
      return daftarkanBengkel(token!, payload);
    },
    onSuccess: () => {
      tampilkan({
        jenis: "sukses",
        pesan: "Pendaftaran terkirim. Menunggu verifikasi admin.",
      });
      router.push("/mitra/dashboard");
    },
    onError: (e) =>
      tampilkan({
        jenis: "galat",
        pesan: e instanceof GalatApi ? e.message : "Gagal mendaftarkan bengkel",
      }),
  });

  function isi<K extends keyof typeof form>(
    kunci: K,
    nilai: (typeof form)[K],
  ) {
    setForm((p) => ({ ...p, [kunci]: nilai }));
  }

  function gunakanLokasiSaya() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      isi("lintang", String(pos.coords.latitude));
      isi("bujur", String(pos.coords.longitude));
    });
  }

  if (!token) {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa sesi...
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl uppercase tracking-tight">
            Daftarkan Bengkel
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Lengkapi data berikut. Bengkel akan ditinjau admin sebelum tampil
            di pencarian publik.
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

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          mutasi.mutate();
        }}
      >
        <Kartu kuat className="space-y-4 p-5">
          <h2 className="font-heading text-xl uppercase">Identitas</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm sm:col-span-2">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Nama Bengkel
              </span>
              <Input
                required
                value={form.nama}
                onChange={(e) => isi("nama", e.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm sm:col-span-2">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Deskripsi
              </span>
              <textarea
                rows={3}
                value={form.deskripsi}
                onChange={(e) => isi("deskripsi", e.target.value)}
                className="w-full rounded border-tegas border-besi-900 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-karat-500 dark:bg-besi-900"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Spesialisasi
              </span>
              <select
                value={form.spesialisasi}
                onChange={(e) =>
                  isi(
                    "spesialisasi",
                    e.target.value as DaftarBengkelDTO["spesialisasi"],
                  )
                }
                className="w-full rounded border-tegas border-besi-900 bg-white px-3 py-2 text-sm dark:bg-besi-900"
              >
                {SPESIALISASI.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Sertifikasi
              </span>
              <select
                value={form.sertifikasi}
                onChange={(e) =>
                  isi(
                    "sertifikasi",
                    e.target.value as NonNullable<
                      DaftarBengkelDTO["sertifikasi"]
                    >,
                  )
                }
                className="w-full rounded border-tegas border-besi-900 bg-white px-3 py-2 text-sm dark:bg-besi-900"
              >
                {SERTIFIKASI.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm sm:col-span-2">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Nomor Telepon
              </span>
              <Input
                required
                inputMode="tel"
                value={form.nomorTelepon}
                onChange={(e) => isi("nomorTelepon", e.target.value)}
              />
            </label>
          </div>
        </Kartu>

        <Kartu kuat className="space-y-4 p-5">
          <h2 className="font-heading text-xl uppercase">Alamat</h2>
          <label className="block space-y-1 text-sm">
            <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
              Alamat Lengkap
            </span>
            <textarea
              required
              rows={2}
              value={form.alamatLengkap}
              onChange={(e) => isi("alamatLengkap", e.target.value)}
              className="w-full rounded border-tegas border-besi-900 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-karat-500 dark:bg-besi-900"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Provinsi
              </span>
              <Input
                required
                value={form.provinsi}
                onChange={(e) => isi("provinsi", e.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Kota
              </span>
              <Input
                required
                value={form.kota}
                onChange={(e) => isi("kota", e.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Kecamatan
              </span>
              <Input
                value={form.kecamatan}
                onChange={(e) => isi("kecamatan", e.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Kode Pos
              </span>
              <Input
                value={form.kodePos}
                onChange={(e) => isi("kodePos", e.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Lintang
              </span>
              <Input
                required
                inputMode="decimal"
                value={form.lintang}
                onChange={(e) => isi("lintang", e.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Bujur
              </span>
              <Input
                required
                inputMode="decimal"
                value={form.bujur}
                onChange={(e) => isi("bujur", e.target.value)}
              />
            </label>
          </div>
          <Tombol
            type="button"
            varian="garis"
            ukuran="sm"
            onClick={gunakanLokasiSaya}
          >
            Gunakan Lokasi Saat Ini
          </Tombol>
        </Kartu>

        <Kartu kuat className="space-y-4 p-5">
          <h2 className="font-heading text-xl uppercase">Jam Operasional</h2>
          <p className="text-xs text-besi-500">
            Kosongkan kedua kolom untuk hari libur.
          </p>
          <div className="space-y-2">
            {jam.map((b, i) => (
              <div
                key={b.hari}
                className="grid grid-cols-[100px_1fr_1fr] items-center gap-3"
              >
                <span className="text-sm font-semibold capitalize">
                  {b.hari}
                </span>
                <input
                  type="time"
                  value={b.buka}
                  onChange={(e) =>
                    setJam((p) =>
                      p.map((x, idx) =>
                        idx === i ? { ...x, buka: e.target.value } : x,
                      ),
                    )
                  }
                  className="rounded border-tegas border-besi-900 bg-white px-2 py-1 text-sm dark:bg-besi-900"
                />
                <input
                  type="time"
                  value={b.tutup}
                  onChange={(e) =>
                    setJam((p) =>
                      p.map((x, idx) =>
                        idx === i ? { ...x, tutup: e.target.value } : x,
                      ),
                    )
                  }
                  className="rounded border-tegas border-besi-900 bg-white px-2 py-1 text-sm dark:bg-besi-900"
                />
              </div>
            ))}
          </div>
        </Kartu>

        {mutasi.isError && (
          <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
            {mutasi.error instanceof GalatApi
              ? mutasi.error.message
              : "Gagal mendaftarkan bengkel."}
          </p>
        )}

        <div className="flex justify-end">
          <Tombol type="submit" varian="utama" sedangMemuat={mutasi.isPending}>
            Kirim Pendaftaran
          </Tombol>
        </div>
      </form>
    </div>
  );
}
