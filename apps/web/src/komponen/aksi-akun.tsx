"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";

import { gunakanSesi } from "../konteks/sesi";
import { LoncengNotifikasi } from "./lonceng-notifikasi";

// Aksi akun di kanan bilah navigasi. Dipisah jadi client component
// supaya BilahNavigasi tetap bisa dirender di server.
export function AksiAkun() {
  const { pengguna, sudahMasuk, keluar } = gunakanSesi();
  const router = useRouter();

  if (!sudahMasuk || !pengguna) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/masuk"
          className="hidden text-sm font-semibold uppercase tracking-wide hover:text-karat-700 sm:inline"
        >
          Masuk
        </Link>
        <Link
          href="/daftar"
          className="rounded-sm border-tegas border-besi-900 bg-besi-900 px-3 py-1.5 text-sm font-semibold uppercase tracking-wide text-krem hover:bg-besi-800"
        >
          Daftar
        </Link>
      </div>
    );
  }

  const namaPendek = pengguna.namaLengkap.split(" ")[0] ?? pengguna.email;

  return (
    <div className="flex items-center gap-3">
      <LoncengNotifikasi />
      <Link
        href="/akun"
        className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
      >
        <User className="h-4 w-4" />
        <span className="hidden sm:inline">{namaPendek}</span>
      </Link>
      <button
        type="button"
        onClick={() => {
          keluar();
          router.push("/");
        }}
        className="rounded-sm border-tegas border-besi-900 bg-transparent p-1.5 hover:bg-besi-100 dark:hover:bg-besi-800"
        aria-label="Keluar"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}
