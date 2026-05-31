"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../src/konteks/sesi";

const labelPeran: Record<string, string> = {
  PELANGGAN: "Pelanggan",
  PEMILIK_BENGKEL: "Pemilik Bengkel",
  MEKANIK: "Mekanik",
  ADMIN: "Admin",
};

export default function HalamanAkun() {
  const router = useRouter();
  const { pengguna, sudahMasuk, keluar } = gunakanSesi();

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/akun");
    }
  }, [sudahMasuk, router]);

  if (!pengguna) {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa sesi...
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl space-y-6 px-4 py-12">
      <div className="space-y-1">
        <h1 className="font-heading text-4xl uppercase tracking-tight">
          Akun Saya
        </h1>
        <p className="text-sm text-besi-600 dark:text-besi-400">
          Kelola profil, kendaraan, dan riwayat servis Anda.
        </p>
      </div>

      <Kartu kuat className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-heading text-2xl uppercase">
              {pengguna.namaLengkap}
            </p>
            <p className="text-sm text-besi-600 dark:text-besi-400">
              {pengguna.email}
            </p>
          </div>
          <span className="rounded-sm border-tegas border-besi-900 bg-safety px-2 py-1 text-xs font-semibold uppercase tracking-wide">
            {labelPeran[pengguna.peran] ?? pengguna.peran}
          </span>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/akun/kendaraan">
            <Tombol varian="garis" ukuran="sm">
              Kendaraan Saya
            </Tombol>
          </Link>
          <Link href="/akun/alamat">
            <Tombol varian="garis" ukuran="sm">
              Alamat Saya
            </Tombol>
          </Link>
          <Link href="/akun/booking">
            <Tombol varian="garis" ukuran="sm">
              Riwayat Booking
            </Tombol>
          </Link>
          <Link href="/akun/transaksi">
            <Tombol varian="garis" ukuran="sm">
              Transaksi Saya
            </Tombol>
          </Link>
          <Link href="/akun/notifikasi">
            <Tombol varian="garis" ukuran="sm">
              Notifikasi
            </Tombol>
          </Link>
          <Link href="/akun/chat">
            <Tombol varian="garis" ukuran="sm">
              Konsultasi
            </Tombol>
          </Link>
          {pengguna.peran === "PEMILIK_BENGKEL" && (
            <Link href="/mitra/dashboard">
              <Tombol varian="sekunder" ukuran="sm">
                Dashboard Mitra
              </Tombol>
            </Link>
          )}
          {pengguna.peran === "MEKANIK" && (
            <>
              <Link href="/mekanik/booking">
                <Tombol varian="sekunder" ukuran="sm">
                  Antrian Servis
                </Tombol>
              </Link>
              <Link href="/mekanik/chat">
                <Tombol varian="garis" ukuran="sm">
                  Pesan Pelanggan
                </Tombol>
              </Link>
            </>
          )}
          {pengguna.peran === "PELANGGAN" && (
            <Link href="/mitra/daftar">
              <Tombol varian="garis" ukuran="sm">
                Daftarkan Bengkel
              </Tombol>
            </Link>
          )}
          {pengguna.peran === "ADMIN" && (
            <Link href="/admin">
              <Tombol varian="sekunder" ukuran="sm">
                Panel Admin
              </Tombol>
            </Link>
          )}
          <Tombol
            varian="bahaya"
            ukuran="sm"
            onClick={() => {
              keluar();
              router.push("/");
            }}
          >
            Keluar
          </Tombol>
        </div>
      </Kartu>
    </div>
  );
}
