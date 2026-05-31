"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowLeft, MapPin, Star } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilBengkelMilikSaya,
  ambilBookingUntukBengkel,
  ambilMekanikBengkel,
  tugaskanMekanik,
  ubahJadwalBooking,
  ubahStatusBooking,
  GalatApi,
  type StatusBooking,
} from "../../../src/lib/api";

const LABEL_STATUS: Record<StatusBooking, string> = {
  MENUNGGU_KONFIRMASI: "Menunggu Konfirmasi",
  DITERIMA: "Diterima",
  DIAGNOSA: "Diagnosa",
  PENGERJAAN: "Dikerjakan",
  QUALITY_CHECK: "Quality Check",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

// Daftar transisi yang relevan untuk aksi mitra. DIBATALKAN sengaja tidak
// dimasukkan di sini karena fokus dashboard adalah memajukan progres servis.
const AKSI_TRANSISI: Partial<Record<StatusBooking, StatusBooking[]>> = {
  MENUNGGU_KONFIRMASI: ["DITERIMA"],
  DITERIMA: ["DIAGNOSA"],
  DIAGNOSA: ["PENGERJAAN"],
  PENGERJAAN: ["QUALITY_CHECK"],
  QUALITY_CHECK: ["SELESAI"],
};

function formatJadwal(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function DashboardMitra() {
  const router = useRouter();
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();
  const [bengkelAktif, setBengkelAktif] = useState<string | null>(null);

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/mitra/dashboard");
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

  const qBooking = useQuery({
    queryKey: ["booking-bengkel", bengkelAktif],
    queryFn: () => ambilBookingUntukBengkel(token!, bengkelAktif!),
    enabled: Boolean(token && bengkelAktif),
  });

  const mutasi = useMutation({
    mutationFn: (p: { id: string; status: StatusBooking }) =>
      ubahStatusBooking(token!, p.id, { status: p.status }),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["booking-bengkel", bengkelAktif] }),
  });

  const qMekanik = useQuery({
    queryKey: ["mekanik", bengkelAktif],
    queryFn: () => ambilMekanikBengkel(token!, bengkelAktif!),
    enabled: Boolean(token && bengkelAktif),
  });

  const mTugaskan = useMutation({
    mutationFn: (p: { bookingId: string; mekanikId: string | null }) =>
      tugaskanMekanik(token!, p.bookingId, p.mekanikId),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["booking-bengkel", bengkelAktif] }),
  });

  const [reschedId, setReschedId] = useState<string | null>(null);
  const [reschedJadwal, setReschedJadwal] = useState("");
  const [reschedAlasan, setReschedAlasan] = useState("");

  const mResched = useMutation({
    mutationFn: (p: { id: string; jadwal: string; alasan?: string }) =>
      ubahJadwalBooking(
        token!,
        p.id,
        new Date(p.jadwal).toISOString(),
        p.alasan,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["booking-bengkel", bengkelAktif] });
      setReschedId(null);
      setReschedJadwal("");
      setReschedAlasan("");
    },
  });

  const bengkelTerpilih = useMemo(
    () => qBengkel.data?.find((b) => b.id === bengkelAktif) ?? null,
    [qBengkel.data, bengkelAktif],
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
            Dashboard Mitra
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Kelola booking masuk dari pelanggan.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/mitra/transaksi"
            className="text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
          >
            Transaksi
          </Link>
          <Link
            href="/mitra/statistik"
            className="text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
          >
            Statistik
          </Link>
          <Link
            href="/mitra/chat"
            className="text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
          >
            Konsultasi
          </Link>
          <Link
            href="/mitra/ulasan"
            className="text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
          >
            Ulasan
          </Link>
          <Link
            href="/akun"
            className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Akun
          </Link>
        </div>
      </div>

      {qBengkel.isLoading && (
        <p className="text-sm text-besi-600">Memuat bengkel...</p>
      )}

      {qBengkel.data && qBengkel.data.length === 0 && (
        <Kartu kuat className="space-y-3 p-6">
          <p className="text-sm text-besi-700 dark:text-besi-200">
            Anda belum memiliki bengkel terdaftar di akun ini.
          </p>
          <p className="text-xs text-besi-500">
            Hubungi tim Ikodio untuk pendaftaran mitra resmi.
          </p>
        </Kartu>
      )}

      {qBengkel.data && qBengkel.data.length > 0 && (
        <>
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

          {bengkelTerpilih && (
            <Kartu kuat className="space-y-2 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-heading text-2xl uppercase">
                    {bengkelTerpilih.nama}
                  </h2>
                  <p className="flex items-center gap-1 text-xs text-besi-600">
                    <MapPin className="h-3 w-3" />
                    {bengkelTerpilih.kota}, {bengkelTerpilih.provinsi}
                  </p>
                </div>
                <span className="flex items-center gap-1 text-sm">
                  <Star className="h-4 w-4 fill-safety text-safety" />
                  {bengkelTerpilih.ratingRataRata.toFixed(1)} (
                  {bengkelTerpilih.jumlahUlasan})
                </span>
                <span
                  className={`rounded-sm border-tegas border-besi-900 px-2 py-1 text-xs font-semibold uppercase ${
                    bengkelTerpilih.status === "AKTIF"
                      ? "bg-pertamax text-krem"
                      : "bg-safety"
                  }`}
                >
                  {bengkelTerpilih.status}
                </span>
              </div>
              <div className="pt-2">
                <Link
                  href={`/mitra/bengkel/${bengkelTerpilih.id}/mekanik`}
                  className="text-sm font-semibold uppercase tracking-wide text-karat-700 hover:underline"
                >
                  Kelola Mekanik
                </Link>
                <span className="mx-2 text-besi-400">·</span>
                <Link
                  href="/mitra/chat"
                  className="text-sm font-semibold uppercase tracking-wide text-karat-700 hover:underline"
                >
                  Konsultasi Masuk
                </Link>
              </div>
            </Kartu>
          )}

          <section className="space-y-3">
            <h3 className="font-heading text-2xl uppercase">Booking Masuk</h3>
            {qBooking.isLoading && (
              <p className="text-sm text-besi-600">Memuat...</p>
            )}
            {qBooking.data && qBooking.data.length === 0 && (
              <Kartu className="p-5 text-sm text-besi-600">
                Tidak ada booking untuk bengkel ini.
              </Kartu>
            )}
            <div className="space-y-3">
              {qBooking.data?.map((b) => {
                const aksi = AKSI_TRANSISI[b.status] ?? [];
                return (
                  <Kartu key={b.id} kuat className="space-y-3 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-heading text-lg uppercase">
                          {b.pengguna.namaLengkap}
                        </p>
                        <p className="text-xs text-besi-600">
                          {b.pengguna.nomorHp ?? "Tanpa nomor HP"}
                        </p>
                      </div>
                      <span className="rounded-sm border-tegas border-besi-900 bg-besi-100 px-2 py-1 text-xs font-semibold uppercase dark:bg-besi-800">
                        {LABEL_STATUS[b.status]}
                      </span>
                    </div>
                    <div className="grid gap-2 text-sm sm:grid-cols-2">
                      <p>
                        <span className="text-besi-500">Jadwal:</span>{" "}
                        {formatJadwal(b.jadwalServis)}
                      </p>
                      <p>
                        <span className="text-besi-500">Kendaraan:</span>{" "}
                        {b.kendaraan.merk} {b.kendaraan.model} (
                        {b.kendaraan.platNomor})
                      </p>
                      {b.layanan && (
                        <p>
                          <span className="text-besi-500">Layanan:</span>{" "}
                          {b.layanan.namaLayanan}
                        </p>
                      )}
                    </div>
                    {b.keluhan && (
                      <p className="rounded border border-besi-200 bg-besi-50 px-3 py-2 text-xs text-besi-700 dark:border-besi-700 dark:bg-besi-800 dark:text-besi-300">
                        <span className="font-semibold">Keluhan:</span>{" "}
                        {b.keluhan}
                      </p>
                    )}
                    {(
                      ["DITERIMA", "DIAGNOSA", "PENGERJAAN", "QUALITY_CHECK"] as StatusBooking[]
                    ).includes(b.status) && (
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <label className="text-xs uppercase tracking-wide text-besi-500">
                          Mekanik:
                        </label>
                        <select
                          className="rounded-sm border-tegas border-besi-900 bg-white px-2 py-1 text-sm dark:bg-besi-900"
                          value={b.mekanikId ?? ""}
                          disabled={mTugaskan.isPending}
                          onChange={(e) =>
                            mTugaskan.mutate({
                              bookingId: b.id,
                              mekanikId: e.target.value || null,
                            })
                          }
                        >
                          <option value="">- Belum ditugaskan -</option>
                          {qMekanik.data
                            ?.filter((m) => m.statusAktif || m.id === b.mekanikId)
                            .map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.namaLengkap}
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {aksi.map((s) => (
                        <Tombol
                          key={s}
                          varian="utama"
                          ukuran="sm"
                          disabled={mutasi.isPending}
                          onClick={() => mutasi.mutate({ id: b.id, status: s })}
                        >
                          Tandai {LABEL_STATUS[s]}
                        </Tombol>
                      ))}
                      {(["MENUNGGU_KONFIRMASI", "DITERIMA"] as StatusBooking[]).includes(
                        b.status,
                      ) && (
                        <Tombol
                          varian="garis"
                          ukuran="sm"
                          onClick={() => {
                            setReschedId(reschedId === b.id ? null : b.id);
                            const d = new Date(b.jadwalServis);
                            const lokal = new Date(
                              d.getTime() - d.getTimezoneOffset() * 60000,
                            )
                              .toISOString()
                              .slice(0, 16);
                            setReschedJadwal(lokal);
                            setReschedAlasan("");
                          }}
                        >
                          {reschedId === b.id ? "Tutup" : "Ubah Jadwal"}
                        </Tombol>
                      )}
                      {b.status === "MENUNGGU_KONFIRMASI" && (
                        <Tombol
                          varian="bahaya"
                          ukuran="sm"
                          disabled={mutasi.isPending}
                          onClick={() =>
                            mutasi.mutate({ id: b.id, status: "DIBATALKAN" })
                          }
                        >
                          Tolak
                        </Tombol>
                      )}
                      {(
                        ["DIAGNOSA", "PENGERJAAN", "QUALITY_CHECK", "SELESAI"] as StatusBooking[]
                      ).includes(b.status) && (
                        <Link href={`/mitra/booking/${b.id}/invoice`}>
                          <Tombol varian="sekunder" ukuran="sm">
                            Buat invoice
                          </Tombol>
                        </Link>
                      )}
                    </div>
                    {reschedId === b.id && (
                      <form
                        className="grid gap-2 rounded-sm border-tegas border-besi-900 bg-krem-50 p-3 dark:bg-besi-800 sm:grid-cols-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!reschedJadwal) return;
                          mResched.mutate({
                            id: b.id,
                            jadwal: reschedJadwal,
                            alasan: reschedAlasan.trim() || undefined,
                          });
                        }}
                      >
                        <label className="space-y-1 text-xs">
                          <span className="font-medium">Jadwal baru</span>
                          <input
                            type="datetime-local"
                            required
                            value={reschedJadwal}
                            onChange={(e) => setReschedJadwal(e.target.value)}
                            className="block h-9 w-full rounded border border-besi-300 bg-white px-2 text-sm dark:bg-besi-900"
                          />
                        </label>
                        <label className="space-y-1 text-xs">
                          <span className="font-medium">Alasan (opsional)</span>
                          <input
                            maxLength={500}
                            value={reschedAlasan}
                            onChange={(e) => setReschedAlasan(e.target.value)}
                            className="block h-9 w-full rounded border border-besi-300 bg-white px-2 text-sm dark:bg-besi-900"
                          />
                        </label>
                        <div className="sm:col-span-2 flex justify-end">
                          <Tombol
                            type="submit"
                            varian="utama"
                            ukuran="sm"
                            disabled={mResched.isPending}
                          >
                            {mResched.isPending
                              ? "Menyimpan..."
                              : "Simpan Jadwal"}
                          </Tombol>
                        </div>
                        {mResched.isError && (
                          <p className="sm:col-span-2 rounded border-tegas border-pertalite bg-pertalite/10 px-2 py-1 text-xs text-pertalite">
                            {mResched.error instanceof GalatApi
                              ? mResched.error.message
                              : "Gagal mengubah jadwal."}
                          </p>
                        )}
                      </form>
                    )}
                  </Kartu>
                );
              })}
            </div>

            {mutasi.isError && (
              <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
                {mutasi.error instanceof GalatApi
                  ? mutasi.error.message
                  : "Gagal mengubah status."}
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
