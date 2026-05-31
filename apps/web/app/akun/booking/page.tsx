"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowLeft, CalendarClock, MapPin } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";
import { formatRupiah } from "@repo/utils";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilBookingSaya,
  ambilUlasanSaya,
  batalkanBooking,
  GalatApi,
  ubahJadwalBooking,
  type StatusBooking,
} from "../../../src/lib/api";
import { FormUlasan } from "../../../src/komponen/form-ulasan";

const LABEL_STATUS: Record<StatusBooking, { label: string; warna: string }> = {
  MENUNGGU_KONFIRMASI: { label: "Menunggu Konfirmasi", warna: "bg-safety" },
  DITERIMA: { label: "Diterima", warna: "bg-pertamax text-krem" },
  DIAGNOSA: { label: "Diagnosa", warna: "bg-pertamax text-krem" },
  PENGERJAAN: { label: "Dikerjakan", warna: "bg-karat-600 text-krem" },
  QUALITY_CHECK: { label: "Quality Check", warna: "bg-karat-600 text-krem" },
  SELESAI: { label: "Selesai", warna: "bg-besi-200 text-besi-900" },
  DIBATALKAN: { label: "Dibatalkan", warna: "bg-pertalite/20 text-pertalite" },
};

const BISA_DIBATALKAN: StatusBooking[] = [
  "MENUNGGU_KONFIRMASI",
  "DITERIMA",
  "DIAGNOSA",
];

const BISA_RESCHEDULE: StatusBooking[] = ["MENUNGGU_KONFIRMASI", "DITERIMA"];

function formatJadwal(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HalamanBookingSaya() {
  const router = useRouter();
  const { token, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();

  useEffect(() => {
    if (!sudahMasuk) router.replace("/masuk?tujuan=/akun/booking");
  }, [sudahMasuk, router]);

  const kueri = useQuery({
    queryKey: ["booking-saya"],
    queryFn: () => ambilBookingSaya(token!),
    enabled: Boolean(token),
  });

  const kueriUlasan = useQuery({
    queryKey: ["ulasan-saya"],
    queryFn: () => ambilUlasanSaya(token!),
    enabled: Boolean(token),
  });

  const mutasiBatal = useMutation({
    mutationFn: (id: string) => batalkanBooking(token!, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["booking-saya"] }),
  });

  const [reschedId, setReschedId] = useState<string | null>(null);
  const [reschedJadwal, setReschedJadwal] = useState("");
  const [reschedAlasan, setReschedAlasan] = useState("");

  const mutasiResched = useMutation({
    mutationFn: (args: { id: string; jadwal: string; alasan?: string }) =>
      ubahJadwalBooking(
        token!,
        args.id,
        new Date(args.jadwal).toISOString(),
        args.alasan,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["booking-saya"] });
      setReschedId(null);
      setReschedJadwal("");
      setReschedAlasan("");
    },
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
            Riwayat Booking
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Pantau status servis dan riwayat reservasi Anda.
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

      {kueri.isLoading && <p className="text-sm text-besi-600">Memuat...</p>}

      {kueri.data && kueri.data.length === 0 && (
        <Kartu className="space-y-3 p-6 text-center">
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Belum ada booking. Cari bengkel terdekat untuk memulai.
          </p>
          <Link href="/bengkel">
            <Tombol varian="utama">Cari Bengkel</Tombol>
          </Link>
        </Kartu>
      )}

      <div className="space-y-3">
        {kueri.data?.map((b) => {
          const meta = LABEL_STATUS[b.status];
          return (
            <Kartu key={b.id} kuat className="space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/bengkel/${b.bengkel.id}`}
                    className="font-heading text-xl uppercase hover:text-karat-700"
                  >
                    {b.bengkel.nama}
                  </Link>
                  <p className="flex items-center gap-1 text-xs text-besi-600 dark:text-besi-400">
                    <MapPin className="h-3 w-3" />
                    {b.bengkel.kota}
                  </p>
                </div>
                <span
                  className={`rounded-sm border-tegas border-besi-900 px-2 py-1 text-xs font-semibold uppercase tracking-wide ${meta.warna}`}
                >
                  {meta.label}
                </span>
              </div>

              <div className="grid gap-2 text-sm sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-besi-500" />
                  {formatJadwal(b.jadwalServis)}
                </p>
                <p>
                  <span className="text-besi-500">Kendaraan:</span>{" "}
                  {b.kendaraan.merk} {b.kendaraan.model} &middot;{" "}
                  {b.kendaraan.platNomor}
                </p>
                {b.layanan && (
                  <p>
                    <span className="text-besi-500">Layanan:</span>{" "}
                    {b.layanan.namaLayanan}
                  </p>
                )}
                {b.estimasiBiaya && (
                  <p>
                    <span className="text-besi-500">Estimasi:</span>{" "}
                    {formatRupiah(Number(b.estimasiBiaya))}
                  </p>
                )}
              </div>

              {b.keluhan && (
                <p className="rounded border border-besi-200 bg-besi-50 px-3 py-2 text-xs text-besi-700 dark:border-besi-700 dark:bg-besi-800 dark:text-besi-300">
                  <span className="font-semibold">Keluhan:</span> {b.keluhan}
                </p>
              )}

              {BISA_DIBATALKAN.includes(b.status) && (
                <div className="flex flex-wrap justify-end gap-2">
                  {BISA_RESCHEDULE.includes(b.status) && (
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
                  <Tombol
                    varian="bahaya"
                    ukuran="sm"
                    disabled={mutasiBatal.isPending}
                    onClick={() => {
                      if (confirm("Batalkan booking ini?")) {
                        mutasiBatal.mutate(b.id);
                      }
                    }}
                  >
                    Batalkan
                  </Tombol>
                </div>
              )}

              {reschedId === b.id && (
                <form
                  className="grid gap-2 rounded-sm border-tegas border-besi-900 bg-krem-50 p-3 dark:bg-besi-800 sm:grid-cols-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!reschedJadwal) return;
                    mutasiResched.mutate({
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
                      className="block h-9 w-full rounded border border-besi-300 bg-white px-2 text-sm focus:border-karat-600 focus:outline-none focus:ring-1 focus:ring-karat-600 dark:bg-besi-900"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-medium">Alasan (opsional)</span>
                    <input
                      maxLength={500}
                      value={reschedAlasan}
                      onChange={(e) => setReschedAlasan(e.target.value)}
                      className="block h-9 w-full rounded border border-besi-300 bg-white px-2 text-sm focus:border-karat-600 focus:outline-none focus:ring-1 focus:ring-karat-600 dark:bg-besi-900"
                      placeholder="Bentrok jadwal, dll."
                    />
                  </label>
                  <div className="sm:col-span-2 flex justify-end">
                    <Tombol
                      type="submit"
                      varian="utama"
                      ukuran="sm"
                      disabled={mutasiResched.isPending}
                    >
                      {mutasiResched.isPending
                        ? "Menyimpan..."
                        : "Simpan Jadwal"}
                    </Tombol>
                  </div>
                  {mutasiResched.isError && (
                    <p className="sm:col-span-2 rounded border-tegas border-pertalite bg-pertalite/10 px-2 py-1 text-xs text-pertalite">
                      {mutasiResched.error instanceof GalatApi
                        ? mutasiResched.error.message
                        : "Gagal mengubah jadwal."}
                    </p>
                  )}
                </form>
              )}

              {b.status === "SELESAI" && (() => {
                const ulasan = kueriUlasan.data?.find(
                  (u) => u.bengkelId === b.bengkel.id,
                );
                return (
                  <FormUlasan
                    bengkelId={b.bengkel.id}
                    pernahMengulas={Boolean(ulasan)}
                    ratingAwal={ulasan?.rating}
                    komentarAwal={ulasan?.komentar ?? undefined}
                  />
                );
              })()}
            </Kartu>
          );
        })}
      </div>

      {mutasiBatal.isError && (
        <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
          {mutasiBatal.error instanceof GalatApi
            ? mutasiBatal.error.message
            : "Gagal membatalkan booking."}
        </p>
      )}
    </div>
  );
}
