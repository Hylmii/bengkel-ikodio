import Link from "next/link";
import { Tombol } from "@repo/ui/button";

export default function HalamanTidakDitemukan() {
  return (
    <div className="container mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="font-heading text-7xl uppercase tracking-tight text-karat-700">
        404
      </p>
      <h1 className="mt-2 font-heading text-2xl uppercase tracking-tight">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm text-besi-600 dark:text-besi-400">
        Tautan yang Anda akses tidak tersedia atau sudah dipindahkan. Periksa
        kembali alamatnya atau kembali ke beranda.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/">
          <Tombol varian="utama">Kembali ke Beranda</Tombol>
        </Link>
        <Link href="/bengkel">
          <Tombol varian="garis">Cari Bengkel</Tombol>
        </Link>
      </div>
    </div>
  );
}
