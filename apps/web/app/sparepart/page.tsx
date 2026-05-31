import { Suspense } from "react";
import type { Metadata } from "next";
import { PencarianSparepart } from "../../src/komponen/pencarian-sparepart";

export const metadata: Metadata = {
  title: "Cari Sparepart",
  description:
    "Cari sparepart asli, OEM, dan aftermarket dari bengkel mitra Ikodio terdekat dari lokasi Anda.",
};

export default function HalamanCariSparepart() {
  return (
    <main className="container mx-auto px-4 py-10">
      <header className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-karat-700">
          Katalog Sparepart
        </span>
        <h1 className="font-heading text-4xl uppercase md:text-5xl">
          Cari Sparepart yang Anda Butuhkan
        </h1>
        <p className="mt-3 max-w-2xl text-besi-700 dark:text-besi-300">
          Masukkan nama atau nomor part. Berikan akses lokasi untuk melihat
          ketersediaan di bengkel mitra terdekat dari Anda.
        </p>
      </header>

      <Suspense>
        <PencarianSparepart />
      </Suspense>
    </main>
  );
}
