"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { Tombol } from "@repo/ui/button";
import { Kartu } from "@repo/ui/card";
import { Input } from "@repo/ui/input";

import { masukPengguna, GalatApi } from "../../../src/lib/api";
import { gunakanSesi } from "../../../src/konteks/sesi";

export default function HalamanMasuk() {
  const router = useRouter();
  const paramQS = useSearchParams();
  const tujuan = paramQS.get("tujuan") ?? "/";
  const { masuk } = gunakanSesi();

  const [email, setEmail] = useState("");
  const [kataSandi, setKataSandi] = useState("");

  const mutasi = useMutation({
    mutationFn: masukPengguna,
    onSuccess: (hasil) => {
      masuk(hasil.token, hasil.pengguna);
      router.push(tujuan);
    },
  });

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <Kartu kuat className="space-y-6 p-6">
        <div className="space-y-1">
          <h1 className="font-heading text-3xl uppercase tracking-tight">
            Masuk Akun
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Akses booking servis, riwayat kendaraan, dan dashboard mitra.
          </p>
        </div>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            mutasi.mutate({ email, kataSandi });
          }}
        >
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
            <span className="font-medium">Kata Sandi</span>
            <Input
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              value={kataSandi}
              onChange={(e) => setKataSandi(e.target.value)}
              placeholder="Minimal 8 karakter"
            />
          </label>

          {mutasi.isError && (
            <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
              {mutasi.error instanceof GalatApi
                ? mutasi.error.message
                : "Tidak dapat masuk. Coba lagi."}
            </p>
          )}

          <Tombol
            type="submit"
            varian="utama"
            ukuran="md"
            className="w-full"
            disabled={mutasi.isPending}
          >
            {mutasi.isPending ? "Memproses..." : "Masuk"}
          </Tombol>
        </form>

        <p className="text-center text-sm text-besi-600 dark:text-besi-400">
          Belum punya akun?{" "}
          <Link
            href="/daftar"
            className="font-medium text-karat-600 underline-offset-4 hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </Kartu>
    </div>
  );
}
