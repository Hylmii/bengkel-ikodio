"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../src/konteks/sesi";
import {
  ambilBengkelMenunggu,
  ambilRingkasanAdmin,
  ubahStatusBengkel,
  GalatApi,
} from "../../src/lib/api";

export default function HalamanAdmin() {
  const router = useRouter();
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/admin");
      return;
    }
    if (pengguna && pengguna.peran !== "ADMIN") {
      router.replace("/akun");
    }
  }, [sudahMasuk, pengguna, router]);

  const kueri = useQuery({
    queryKey: ["bengkel-menunggu"],
    queryFn: () => ambilBengkelMenunggu(token!),
    enabled: Boolean(token && pengguna?.peran === "ADMIN"),
  });

  const kueriRingkasan = useQuery({
    queryKey: ["admin", "ringkasan"],
    queryFn: () => ambilRingkasanAdmin(token!),
    enabled: Boolean(token && pengguna?.peran === "ADMIN"),
  });

  const mutasi = useMutation({
    mutationFn: (p: { id: string; status: "AKTIF" | "DITOLAK" }) =>
      ubahStatusBengkel(token!, p.id, p.status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bengkel-menunggu"] }),
  });

  if (!token || pengguna?.peran !== "ADMIN") {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa akses...
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl uppercase tracking-tight">
            Panel Admin
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Verifikasi bengkel yang menunggu persetujuan.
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
        <Link href="/admin/pengguna">
          <Tombol varian="sekunder" ukuran="sm">
            Manajemen Pengguna
          </Tombol>
        </Link>
        <Link href="/admin/ulasan">
          <Tombol varian="sekunder" ukuran="sm">
            Moderasi Ulasan
          </Tombol>
        </Link>
        <Link href="/admin/laporan-ulasan">
          <Tombol varian="sekunder" ukuran="sm">
            Laporan Ulasan
          </Tombol>
        </Link>
        <Link href="/admin/kategori-part">
          <Tombol varian="sekunder" ukuran="sm">
            Kategori Sparepart
          </Tombol>
        </Link>
      </div>

      {kueriRingkasan.data && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Kartu className="p-4">
            <p className="text-xs uppercase tracking-wide text-besi-600">
              Total Pengguna
            </p>
            <p className="font-heading text-3xl">
              {kueriRingkasan.data.pengguna.total}
            </p>
            <p className="text-xs text-besi-500">
              {kueriRingkasan.data.pengguna.pelanggan} pelanggan &middot;{" "}
              {kueriRingkasan.data.pengguna.pemilikBengkel} pemilik &middot;{" "}
              {kueriRingkasan.data.pengguna.mekanik} mekanik
            </p>
          </Kartu>
          <Kartu className="p-4">
            <p className="text-xs uppercase tracking-wide text-besi-600">
              Bengkel
            </p>
            <p className="font-heading text-3xl">
              {kueriRingkasan.data.bengkel.total}
            </p>
            <p className="text-xs text-besi-500">
              {kueriRingkasan.data.bengkel.aktif} aktif &middot;{" "}
              {kueriRingkasan.data.bengkel.menunggu} menunggu
            </p>
          </Kartu>
          <Kartu className="p-4">
            <p className="text-xs uppercase tracking-wide text-besi-600">
              Booking
            </p>
            <p className="font-heading text-3xl">
              {kueriRingkasan.data.booking.total}
            </p>
            <p className="text-xs text-besi-500">
              {kueriRingkasan.data.booking.hariIni} hari ini
            </p>
          </Kartu>
          <Kartu className="p-4">
            <p className="text-xs uppercase tracking-wide text-besi-600">
              Transaksi Dibayar
            </p>
            <p className="font-heading text-3xl">
              {kueriRingkasan.data.transaksi.dibayar}
            </p>
          </Kartu>
        </div>
      )}

      <div>
        <h2 className="font-heading text-2xl uppercase tracking-tight">
          Verifikasi Bengkel
        </h2>
        <p className="text-sm text-besi-600">
          Bengkel yang menunggu persetujuan admin.
        </p>
      </div>

      {kueri.isLoading && <p className="text-sm text-besi-600">Memuat...</p>}

      {kueri.data && kueri.data.length === 0 && (
        <Kartu className="p-6 text-sm text-besi-600">
          Tidak ada bengkel yang menunggu verifikasi.
        </Kartu>
      )}

      <div className="space-y-3">
        {kueri.data?.map((b) => (
          <Kartu key={b.id} kuat className="space-y-3 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-heading text-xl uppercase">{b.nama}</h2>
                <p className="text-xs text-besi-600">
                  {b.kota}, {b.provinsi} &middot; {b.spesialisasi} &middot;{" "}
                  {b.sertifikasi.replace("_", " ")}
                </p>
              </div>
              <span className="rounded-sm border-tegas border-besi-900 bg-safety px-2 py-1 text-xs font-semibold uppercase">
                Menunggu
              </span>
            </div>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <p>
                <span className="text-besi-500">Alamat:</span>{" "}
                {b.alamatLengkap}
              </p>
              <p>
                <span className="text-besi-500">Telp:</span> {b.nomorTelepon}
              </p>
              <p>
                <span className="text-besi-500">Pemilik:</span>{" "}
                {b.pemilik.namaLengkap} ({b.pemilik.email})
              </p>
              <p>
                <span className="text-besi-500">Diajukan:</span>{" "}
                {new Date(b.dibuatPada).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Tombol
                varian="utama"
                ukuran="sm"
                disabled={mutasi.isPending}
                onClick={() => mutasi.mutate({ id: b.id, status: "AKTIF" })}
              >
                Setujui
              </Tombol>
              <Tombol
                varian="bahaya"
                ukuran="sm"
                disabled={mutasi.isPending}
                onClick={() => mutasi.mutate({ id: b.id, status: "DITOLAK" })}
              >
                Tolak
              </Tombol>
            </div>
          </Kartu>
        ))}
      </div>

      {mutasi.isError && (
        <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
          {mutasi.error instanceof GalatApi
            ? mutasi.error.message
            : "Gagal memperbarui status."}
        </p>
      )}
    </div>
  );
}
