import { Suspense } from "react";
import type { Metadata } from "next";
import { PencarianBengkel } from "../../src/komponen/pencarian-bengkel";

export const metadata: Metadata = {
  title: "Cari Bengkel Terdekat",
  description:
    "Temukan bengkel resmi maupun spesialis di sekitar lokasi Anda. Filter berdasarkan radius, spesialisasi, dan sertifikasi.",
};

// Halaman pencarian bengkel. Komponen interaktifnya di-isolate ke client
// component agar halaman ini tetap bisa di-prerender statis untuk SEO.
export default function HalamanCariBengkel() {
  return (
    <main className="container mx-auto px-4 py-10">
      <header className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-karat-700">
          Direktori Bengkel
        </span>
        <h1 className="font-heading text-4xl uppercase md:text-5xl">
          Bengkel Terdekat dari Lokasi Anda
        </h1>
        <p className="mt-3 max-w-2xl text-besi-700 dark:text-besi-300">
          Izinkan akses lokasi untuk melihat daftar bengkel mitra yang paling dekat.
          Anda juga bisa menyaring berdasarkan radius dan kata kunci nama bengkel.
        </p>
      </header>

      <Suspense>
        <PencarianBengkel />
      </Suspense>
    </main>
  );
}
