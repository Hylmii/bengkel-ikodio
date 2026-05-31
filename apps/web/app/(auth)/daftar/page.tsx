"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { Tombol } from "@repo/ui/button";
import { Kartu } from "@repo/ui/card";
import { Input } from "@repo/ui/input";

import { daftarPengguna, GalatApi } from "../../../src/lib/api";
import { gunakanSesi } from "../../../src/konteks/sesi";

export default function HalamanDaftar() {
  const router = useRouter();
  const { masuk } = gunakanSesi();

  const [namaLengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [nomorHp, setNomorHp] = useState("");
  const [kataSandi, setKataSandi] = useState("");

  const mutasi = useMutation({
    mutationFn: daftarPengguna,
    onSuccess: (hasil) => {
      masuk(hasil.token, hasil.pengguna);
      router.push("/");
    },
  });

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <Kartu kuat className="space-y-6 p-6">
        <div className="space-y-1">
          <h1 className="font-heading text-3xl uppercase tracking-tight">
            Buat Akun
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Daftar gratis untuk memesan layanan bengkel dan menyimpan riwayat
            servis kendaraan Anda.
          </p>
        </div>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            mutasi.mutate({
              namaLengkap,
              email,
              kataSandi,
              nomorHp: nomorHp || undefined,
            });
          }}
        >
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Nama Lengkap</span>
            <Input
              required
              minLength={3}
              autoComplete="name"
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              placeholder="Nama sesuai KTP"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Email</span>
            <Input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">
              Nomor HP{" "}
              <span className="text-besi-500">(opsional)</span>
            </span>
            <Input
              type="tel"
              autoComplete="tel"
              value={nomorHp}
              onChange={(e) => setNomorHp(e.target.value)}
              placeholder="08xxxxxxxxxx"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Kata Sandi</span>
            <Input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={kataSandi}
              onChange={(e) => setKataSandi(e.target.value)}
              placeholder="Minimal 8 karakter"
            />
          </label>

          {mutasi.isError && (
            <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
              {mutasi.error instanceof GalatApi
                ? mutasi.error.message
                : "Tidak dapat mendaftar. Coba lagi."}
            </p>
          )}

          <Tombol
            type="submit"
            varian="utama"
            ukuran="md"
            className="w-full"
            disabled={mutasi.isPending}
          >
            {mutasi.isPending ? "Memproses..." : "Daftar Akun"}
          </Tombol>
        </form>

        <p className="text-center text-sm text-besi-600 dark:text-besi-400">
          Sudah punya akun?{" "}
          <Link
            href="/masuk"
            className="font-medium text-karat-600 underline-offset-4 hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </Kartu>
    </div>
  );
}
