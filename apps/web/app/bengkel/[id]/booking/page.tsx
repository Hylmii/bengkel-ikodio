"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Tombol } from "@repo/ui/button";
import { Kartu } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { formatRupiah } from "@repo/utils";

import { gunakanSesi } from "../../../../src/konteks/sesi";
import {
  ambilDetailBengkel,
  ambilKendaraanSaya,
  buatBooking,
  GalatApi,
} from "../../../../src/lib/api";

interface PropsHalaman {
  params: Promise<{ id: string }>;
}

// Jam minimum booking: 2 jam ke depan, dibulatkan ke kelipatan 30 menit.
function nilaiAwalJadwal() {
  const t = new Date(Date.now() + 2 * 60 * 60 * 1000);
  t.setSeconds(0, 0);
  t.setMinutes(t.getMinutes() < 30 ? 30 : 0);
  if (t.getMinutes() === 0) t.setHours(t.getHours() + 1);
  // Format ke yyyy-MM-ddTHH:mm untuk datetime-local
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}T${pad(t.getHours())}:${pad(t.getMinutes())}`;
}

export default function HalamanBookingBaru({ params }: PropsHalaman) {
  const router = useRouter();
  const { token, sudahMasuk } = gunakanSesi();
  const [bengkelId, setBengkelId] = useState<string | null>(null);

  useEffect(() => {
    params.then((p) => setBengkelId(p.id));
  }, [params]);

  useEffect(() => {
    if (!sudahMasuk && bengkelId) {
      router.replace(`/masuk?tujuan=/bengkel/${bengkelId}/booking`);
    }
  }, [sudahMasuk, bengkelId, router]);

  const qBengkel = useQuery({
    queryKey: ["bengkel-detail", bengkelId],
    queryFn: () => ambilDetailBengkel(bengkelId!),
    enabled: Boolean(bengkelId),
  });

  const qKendaraan = useQuery({
    queryKey: ["kendaraan-saya"],
    queryFn: () => ambilKendaraanSaya(token!),
    enabled: Boolean(token),
  });

  const [kendaraanId, setKendaraanId] = useState("");
  const [layananId, setLayananId] = useState("");
  const [jadwal, setJadwal] = useState(nilaiAwalJadwal());
  const [keluhan, setKeluhan] = useState("");

  useEffect(() => {
    if (qKendaraan.data && qKendaraan.data.length > 0 && !kendaraanId) {
      setKendaraanId(qKendaraan.data[0]!.id);
    }
  }, [qKendaraan.data, kendaraanId]);

  const layananTerpilih = useMemo(
    () =>
      qBengkel.data?.layanan.find((l) => l.id === layananId) ?? null,
    [qBengkel.data, layananId],
  );

  const mutasi = useMutation({
    mutationFn: () =>
      buatBooking(token!, {
        bengkelId: bengkelId!,
        kendaraanId,
        layananId: layananId || undefined,
        jadwalServis: new Date(jadwal).toISOString(),
        keluhan: keluhan || undefined,
      }),
    onSuccess: () => router.push("/akun/booking"),
  });

  if (!bengkelId || !token) {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memuat...
      </div>
    );
  }

  if (qBengkel.isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memuat data bengkel...
      </div>
    );
  }

  if (!qBengkel.data) {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Bengkel tidak ditemukan.
      </div>
    );
  }

  const tidakAdaKendaraan =
    qKendaraan.data !== undefined && qKendaraan.data.length === 0;

  return (
    <div className="container mx-auto max-w-3xl space-y-6 px-4 py-12">
      <Link
        href={`/bengkel/${bengkelId}`}
        className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke detail bengkel
      </Link>

      <div className="space-y-1">
        <h1 className="font-heading text-4xl uppercase tracking-tight">
          Booking Servis
        </h1>
        <p className="text-sm text-besi-600 dark:text-besi-400">
          {qBengkel.data.nama} &middot; {qBengkel.data.kota}
        </p>
      </div>

      <Kartu kuat className="space-y-5 p-6">
        {tidakAdaKendaraan && (
          <Kartu className="space-y-3 p-4">
            <p className="text-sm text-besi-700 dark:text-besi-200">
              Anda belum memiliki kendaraan terdaftar. Tambahkan terlebih dahulu
              untuk melanjutkan booking.
            </p>
            <Link href={`/akun/kendaraan`}>
              <Tombol varian="utama" ukuran="sm">
                Tambah Kendaraan
              </Tombol>
            </Link>
          </Kartu>
        )}

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            mutasi.mutate();
          }}
        >
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Pilih Kendaraan</span>
            <select
              required
              value={kendaraanId}
              onChange={(e) => setKendaraanId(e.target.value)}
              disabled={tidakAdaKendaraan}
              className="block h-10 w-full rounded border border-besi-300 bg-white px-3 text-sm text-besi-900 disabled:opacity-50 focus:border-karat-600 focus:outline-none focus:ring-1 focus:ring-karat-600 dark:bg-besi-800 dark:text-krem"
            >
              <option value="">Pilih kendaraan...</option>
              {qKendaraan.data?.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.merk} {k.model} ({k.platNomor})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Layanan (opsional)</span>
            <select
              value={layananId}
              onChange={(e) => setLayananId(e.target.value)}
              className="block h-10 w-full rounded border border-besi-300 bg-white px-3 text-sm text-besi-900 focus:border-karat-600 focus:outline-none focus:ring-1 focus:ring-karat-600 dark:bg-besi-800 dark:text-krem"
            >
              <option value="">Tentukan saat diagnosa</option>
              {qBengkel.data.layanan.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.namaLayanan} &middot; mulai{" "}
                  {formatRupiah(Number(l.hargaMinimum))}
                </option>
              ))}
            </select>
            {layananTerpilih?.deskripsi && (
              <p className="text-xs text-besi-500">
                {layananTerpilih.deskripsi}
              </p>
            )}
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Jadwal Servis</span>
            <Input
              type="datetime-local"
              required
              value={jadwal}
              onChange={(e) => setJadwal(e.target.value)}
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Keluhan</span>
            <textarea
              value={keluhan}
              onChange={(e) => setKeluhan(e.target.value)}
              rows={4}
              placeholder="Contoh: bunyi gluduk-gluduk dari kaki-kaki depan saat jalan berlubang"
              className="block w-full rounded border border-besi-300 bg-white px-3 py-2 text-sm text-besi-900 focus:border-karat-600 focus:outline-none focus:ring-1 focus:ring-karat-600 dark:bg-besi-800 dark:text-krem"
            />
          </label>

          {mutasi.isError && (
            <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
              {mutasi.error instanceof GalatApi
                ? mutasi.error.message
                : "Gagal membuat booking."}
            </p>
          )}

          <Tombol
            type="submit"
            varian="utama"
            className="w-full"
            disabled={mutasi.isPending || tidakAdaKendaraan || !kendaraanId}
          >
            {mutasi.isPending ? "Memproses..." : "Kirim Permintaan Booking"}
          </Tombol>
        </form>
      </Kartu>
    </div>
  );
}
