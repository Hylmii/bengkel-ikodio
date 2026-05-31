"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BarChart3, Pencil, Plus, Power, Trash2 } from "lucide-react";

import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../../../src/konteks/sesi";
import {
  GalatApi,
  ambilBengkelMilikSaya,
  ambilMekanikBengkel,
  ambilStatistikMekanik,
  buatMekanik,
  hapusMekanik,
  ubahMekanik,
  type BuatMekanikDTO,
  type MekanikRingkas,
  type Spesialisasi,
  type UbahMekanikDTO,
} from "../../../../../src/lib/api";

const SPESIALISASI_PILIHAN: { nilai: Spesialisasi; label: string }[] = [
  { nilai: "MOTOR", label: "Motor" },
  { nilai: "MOBIL", label: "Mobil" },
  { nilai: "TRUK", label: "Truk" },
  { nilai: "ALAT_BERAT", label: "Alat Berat" },
  { nilai: "UMUM", label: "Umum" },
];

interface FormState {
  namaLengkap: string;
  nomorTelepon: string;
  pengalamanTahun: string;
  spesialisasi: Spesialisasi[];
}

function formKosong(): FormState {
  return { namaLengkap: "", nomorTelepon: "", pengalamanTahun: "0", spesialisasi: [] };
}

export default function HalamanMekanikBengkel() {
  const params = useParams<{ bengkelId: string }>();
  const bengkelId = params.bengkelId;
  const router = useRouter();
  const qc = useQueryClient();
  const { token, pengguna, sudahMasuk } = gunakanSesi();

  const [mode, setMode] = useState<"daftar" | "tambah" | { ubah: string }>("daftar");
  const [form, setForm] = useState<FormState>(formKosong());
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [statId, setStatId] = useState<string | null>(null);

  const qStat = useQuery({
    queryKey: ["mekanik-stat", statId],
    queryFn: () => ambilStatistikMekanik(token!, statId!),
    enabled: Boolean(token && statId),
  });

  useEffect(() => {
    if (!sudahMasuk) router.replace("/masuk?tujuan=/mitra/dashboard");
  }, [sudahMasuk, router]);

  useEffect(() => {
    if (
      pengguna &&
      pengguna.peran !== "PEMILIK_BENGKEL" &&
      pengguna.peran !== "ADMIN"
    ) {
      router.replace("/");
    }
  }, [pengguna, router]);

  const qBengkel = useQuery({
    queryKey: ["bengkel-milik-saya"],
    queryFn: () => ambilBengkelMilikSaya(token!),
    enabled: Boolean(token),
  });

  const bengkel = useMemo(
    () => qBengkel.data?.find((b) => b.id === bengkelId) ?? null,
    [qBengkel.data, bengkelId],
  );

  const qMekanik = useQuery({
    queryKey: ["mekanik", bengkelId],
    queryFn: () => ambilMekanikBengkel(token!, bengkelId),
    enabled: Boolean(token && bengkelId),
  });

  const mBuat = useMutation({
    mutationFn: (dto: BuatMekanikDTO) => buatMekanik(token!, dto),
    onSuccess: () => {
      setMode("daftar");
      setForm(formKosong());
      qc.invalidateQueries({ queryKey: ["mekanik", bengkelId] });
    },
    onError: (err) =>
      setPesanGalat(err instanceof GalatApi ? err.message : "Gagal menambah mekanik"),
  });

  const mUbah = useMutation({
    mutationFn: (p: { id: string; dto: UbahMekanikDTO }) =>
      ubahMekanik(token!, p.id, p.dto),
    onSuccess: () => {
      setMode("daftar");
      setForm(formKosong());
      qc.invalidateQueries({ queryKey: ["mekanik", bengkelId] });
    },
    onError: (err) =>
      setPesanGalat(err instanceof GalatApi ? err.message : "Gagal mengubah mekanik"),
  });

  const mHapus = useMutation({
    mutationFn: (id: string) => hapusMekanik(token!, id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["mekanik", bengkelId] }),
    onError: (err) =>
      setPesanGalat(err instanceof GalatApi ? err.message : "Gagal menghapus mekanik"),
  });

  function toggleSpesialisasi(s: Spesialisasi) {
    setForm((f) =>
      f.spesialisasi.includes(s)
        ? { ...f, spesialisasi: f.spesialisasi.filter((x) => x !== s) }
        : { ...f, spesialisasi: [...f.spesialisasi, s] },
    );
  }

  function mulaiUbah(m: MekanikRingkas) {
    setMode({ ubah: m.id });
    setForm({
      namaLengkap: m.namaLengkap,
      nomorTelepon: m.nomorTelepon ?? "",
      pengalamanTahun: String(m.pengalamanTahun),
      spesialisasi: m.spesialisasi,
    });
    setPesanGalat(null);
  }

  function kirim() {
    setPesanGalat(null);
    if (!form.namaLengkap.trim()) {
      setPesanGalat("Nama lengkap wajib diisi");
      return;
    }
    const pengalaman = Math.max(0, Number(form.pengalamanTahun) || 0);
    if (mode === "tambah") {
      mBuat.mutate({
        bengkelId,
        namaLengkap: form.namaLengkap.trim(),
        nomorTelepon: form.nomorTelepon.trim() || undefined,
        pengalamanTahun: pengalaman,
        spesialisasi: form.spesialisasi,
      });
    } else if (typeof mode === "object") {
      mUbah.mutate({
        id: mode.ubah,
        dto: {
          namaLengkap: form.namaLengkap.trim(),
          nomorTelepon: form.nomorTelepon.trim() || undefined,
          pengalamanTahun: pengalaman,
          spesialisasi: form.spesialisasi,
        },
      });
    }
  }

  if (!token) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 text-sm text-besi-600">
        Memeriksa sesi...
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/mitra/dashboard">
          <Tombol varian="halus" ukuran="ikon" aria-label="Kembali">
            <ArrowLeft className="h-5 w-5" />
          </Tombol>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Mekanik</h1>
          {bengkel ? (
            <p className="text-sm text-besi-600">{bengkel.nama}</p>
          ) : null}
        </div>
      </div>

      {mode === "daftar" ? (
        <>
          <div className="mb-4 flex justify-end">
            <Tombol
              varian="utama"
              ukuran="sm"
              onClick={() => {
                setMode("tambah");
                setForm(formKosong());
                setPesanGalat(null);
              }}
            >
              <Plus className="mr-1 h-4 w-4" /> Tambah mekanik
            </Tombol>
          </div>

          {qMekanik.isLoading ? (
            <p className="text-sm text-besi-600">Memuat...</p>
          ) : null}

          {qMekanik.data && qMekanik.data.length === 0 ? (
            <Kartu className="p-6 text-sm text-besi-600">
              Belum ada mekanik terdaftar.
            </Kartu>
          ) : null}

          <div className="space-y-3">
            {qMekanik.data?.map((m) => (
              <Kartu key={m.id} className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-base font-semibold">{m.namaLengkap}</p>
                    {!m.statusAktif ? (
                      <span className="rounded-sm border-tegas border-besi-700 bg-besi-100 px-2 py-0.5 text-xs uppercase text-besi-700">
                        Nonaktif
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-besi-600">
                    {m.nomorTelepon ?? "Tanpa nomor telepon"} - {m.pengalamanTahun} thn pengalaman
                  </p>
                  <p className="text-xs text-besi-600">
                    Rating {m.ratingRataRata.toFixed(1)} ({m.jumlahUlasan} ulasan)
                  </p>
                  {m.spesialisasi.length > 0 ? (
                    <p className="mt-1 flex flex-wrap gap-1">
                      {m.spesialisasi.map((s) => (
                        <span
                          key={s}
                          className="rounded-sm border border-besi-300 bg-besi-50 px-2 py-0.5 text-xs uppercase text-besi-700"
                        >
                          {s.replace("_", " ")}
                        </span>
                      ))}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Tombol
                    varian="garis"
                    ukuran="sm"
                    onClick={() => setStatId(statId === m.id ? null : m.id)}
                  >
                    <BarChart3 className="mr-1 h-4 w-4" />
                    {statId === m.id ? "Tutup" : "Statistik"}
                  </Tombol>
                  <Tombol
                    varian="sekunder"
                    ukuran="sm"
                    onClick={() => mulaiUbah(m)}
                  >
                    <Pencil className="mr-1 h-4 w-4" /> Ubah
                  </Tombol>
                  <Tombol
                    varian={m.statusAktif ? "halus" : "utama"}
                    ukuran="sm"
                    onClick={() =>
                      mUbah.mutate({
                        id: m.id,
                        dto: { statusAktif: !m.statusAktif },
                      })
                    }
                  >
                    <Power className="mr-1 h-4 w-4" />
                    {m.statusAktif ? "Nonaktifkan" : "Aktifkan"}
                  </Tombol>
                  <Tombol
                    varian="bahaya"
                    ukuran="sm"
                    onClick={() => mHapus.mutate(m.id)}
                    disabled={mHapus.isPending}
                  >
                    <Trash2 className="mr-1 h-4 w-4" /> Hapus
                  </Tombol>
                </div>
                </div>
                {statId === m.id && (
                  <div className="rounded-sm border-tegas border-besi-900 bg-krem-50 p-3 text-xs dark:bg-besi-800">
                    {qStat.isLoading && <p>Memuat statistik...</p>}
                    {qStat.isError && (
                      <p className="text-pertalite">
                        {qStat.error instanceof GalatApi
                          ? qStat.error.message
                          : "Gagal memuat statistik."}
                      </p>
                    )}
                    {qStat.data && (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                        <div>
                          <p className="text-besi-500">Total Booking</p>
                          <p className="font-heading text-lg">{qStat.data.totalBooking}</p>
                        </div>
                        <div>
                          <p className="text-besi-500">Selesai</p>
                          <p className="font-heading text-lg">{qStat.data.bookingSelesai}</p>
                        </div>
                        <div>
                          <p className="text-besi-500">Berjalan</p>
                          <p className="font-heading text-lg">{qStat.data.bookingBerjalan}</p>
                        </div>
                        <div>
                          <p className="text-besi-500">Bulan Ini</p>
                          <p className="font-heading text-lg">{qStat.data.bookingBulanIni}</p>
                        </div>
                        <div>
                          <p className="text-besi-500">Nilai Pengerjaan</p>
                          <p className="font-heading text-base">
                            Rp{Number(qStat.data.totalNilaiPengerjaan).toLocaleString("id-ID")}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Kartu>
            ))}
          </div>

          {pesanGalat ? (
            <p className="mt-3 text-sm text-bahaya-700">{pesanGalat}</p>
          ) : null}
        </>
      ) : (
        <Kartu className="space-y-4 p-5">
          <h2 className="text-lg font-semibold">
            {mode === "tambah" ? "Tambah Mekanik" : "Ubah Mekanik"}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-besi-600">Nama lengkap</label>
              <input
                className="mt-1 w-full rounded-md border-2 border-besi-900 px-2 py-1.5 text-sm"
                value={form.namaLengkap}
                onChange={(e) => setForm({ ...form, namaLengkap: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-besi-600">Nomor telepon</label>
              <input
                className="mt-1 w-full rounded-md border-2 border-besi-900 px-2 py-1.5 text-sm"
                value={form.nomorTelepon}
                onChange={(e) => setForm({ ...form, nomorTelepon: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-besi-600">Pengalaman (tahun)</label>
              <input
                type="number"
                min={0}
                max={60}
                className="mt-1 w-full rounded-md border-2 border-besi-900 px-2 py-1.5 text-sm"
                value={form.pengalamanTahun}
                onChange={(e) =>
                  setForm({ ...form, pengalamanTahun: e.target.value })
                }
              />
            </div>
          </div>

          <div>
            <p className="text-xs text-besi-600">Spesialisasi</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SPESIALISASI_PILIHAN.map((s) => {
                const aktif = form.spesialisasi.includes(s.nilai);
                return (
                  <button
                    key={s.nilai}
                    type="button"
                    onClick={() => toggleSpesialisasi(s.nilai)}
                    className={`rounded-sm border-tegas border-besi-900 px-3 py-1 text-xs font-semibold uppercase ${
                      aktif
                        ? "bg-besi-900 text-krem"
                        : "bg-white text-besi-900 hover:bg-besi-100"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {pesanGalat ? (
            <p className="text-sm text-bahaya-700">{pesanGalat}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Tombol
              varian="halus"
              ukuran="md"
              onClick={() => {
                setMode("daftar");
                setForm(formKosong());
                setPesanGalat(null);
              }}
            >
              Batal
            </Tombol>
            <Tombol
              varian="utama"
              ukuran="md"
              onClick={kirim}
              disabled={mBuat.isPending || mUbah.isPending}
            >
              {mBuat.isPending || mUbah.isPending ? "Menyimpan..." : "Simpan"}
            </Tombol>
          </div>
        </Kartu>
      )}
    </main>
  );
}
