"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowLeft, Phone } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilBookingMekanik,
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

// Mekanik hanya boleh menggerakkan booking dari DITERIMA ke SELESAI.
const AKSI_TRANSISI: Partial<Record<StatusBooking, StatusBooking[]>> = {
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

export default function HalamanMekanikBooking() {
  const router = useRouter();
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/mekanik/booking");
      return;
    }
    if (pengguna && pengguna.peran !== "MEKANIK") {
      router.replace("/akun");
    }
  }, [sudahMasuk, pengguna, router]);

  const qBooking = useQuery({
    queryKey: ["booking-mekanik"],
    queryFn: () => ambilBookingMekanik(token!),
    enabled: Boolean(token && pengguna?.peran === "MEKANIK"),
  });

  const mutasi = useMutation({
    mutationFn: (p: { id: string; status: StatusBooking }) =>
      ubahStatusBooking(token!, p.id, { status: p.status }),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["booking-mekanik"] }),
  });

  if (!token || pengguna?.peran !== "MEKANIK") {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa akses...
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl uppercase tracking-tight">
            Antrian Servis Saya
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Booking yang ditugaskan kepada Anda. Perbarui status setiap tahap
            pengerjaan.
          </p>
        </div>
        <Link
          href="/akun"
          className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Akun
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/mekanik/chat">
          <Tombol varian="sekunder" ukuran="sm">
            Pesan Pelanggan
          </Tombol>
        </Link>
      </div>

      {qBooking.isLoading && (
        <p className="text-sm text-besi-600">Memuat antrian...</p>
      )}
      {qBooking.isError && (
        <p className="text-sm text-red-700">
          {qBooking.error instanceof GalatApi
            ? qBooking.error.message
            : "Gagal memuat antrian."}
        </p>
      )}

      {qBooking.data && qBooking.data.length === 0 && (
        <Kartu className="p-6 text-sm text-besi-600">
          Belum ada booking yang ditugaskan kepada Anda.
        </Kartu>
      )}

      {qBooking.data && qBooking.data.length > 0 && (
        <div className="space-y-3">
          {qBooking.data.map((b) => {
            const aksi = AKSI_TRANSISI[b.status] ?? [];
            return (
              <Kartu key={b.id} className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-sm border-tegas border-besi-900 bg-karat-100 px-2 py-0.5 text-xs font-semibold uppercase">
                        {LABEL_STATUS[b.status]}
                      </span>
                      <span className="text-sm font-semibold">
                        {b.bengkel.nama}
                      </span>
                    </div>
                    <p className="text-sm">
                      <span className="font-semibold">
                        {b.pengguna.namaLengkap}
                      </span>
                      {b.pengguna.nomorHp && (
                        <a
                          href={`tel:${b.pengguna.nomorHp}`}
                          className="ml-2 inline-flex items-center gap-1 text-xs text-karat-700 hover:underline"
                        >
                          <Phone className="h-3 w-3" />
                          {b.pengguna.nomorHp}
                        </a>
                      )}
                    </p>
                    <p className="text-xs text-besi-600">
                      Jadwal: {formatJadwal(b.jadwalServis)}
                    </p>
                    <p className="text-xs text-besi-600">
                      Kendaraan: {b.kendaraan.merk} {b.kendaraan.model} (
                      {b.kendaraan.tahun}) - {b.kendaraan.platNomor}
                    </p>
                    {b.layanan && (
                      <p className="text-xs text-besi-600">
                        Layanan: {b.layanan.namaLayanan}
                      </p>
                    )}
                    {b.keluhan && (
                      <p className="text-sm leading-relaxed">
                        <span className="text-xs font-semibold uppercase text-besi-600">
                          Keluhan:
                        </span>{" "}
                        {b.keluhan}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {aksi.map((s) => (
                      <Tombol
                        key={s}
                        varian="sekunder"
                        ukuran="sm"
                        onClick={() => mutasi.mutate({ id: b.id, status: s })}
                        disabled={mutasi.isPending}
                      >
                        {LABEL_STATUS[s]}
                      </Tombol>
                    ))}
                  </div>
                </div>
              </Kartu>
            );
          })}
        </div>
      )}
    </div>
  );
}
