import Link from "next/link";
import { Wrench } from "lucide-react";

import { AksiAkun } from "./aksi-akun";

// Bilah navigasi atas, dipasang di layout root agar konsisten di semua halaman.
export function BilahNavigasi() {
  return (
    <header className="sticky top-0 z-30 border-b-tegas border-besi-900 bg-krem/95 backdrop-blur dark:bg-besi-900/95">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border-tegas border-besi-900 bg-karat-600">
            <Wrench className="h-5 w-5 text-krem" strokeWidth={2.5} />
          </span>
          <span className="font-heading text-2xl uppercase tracking-wide">
            Ikodio Bengkel
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/sparepart" className="text-sm font-semibold uppercase tracking-wide hover:text-karat-700">
            Cari Sparepart
          </Link>
          <Link href="/bengkel" className="text-sm font-semibold uppercase tracking-wide hover:text-karat-700">
            Cari Bengkel
          </Link>
          <Link
            href="/mitra"
            className="rounded-sm border-tegas border-besi-900 bg-safety px-3 py-1.5 text-sm font-semibold uppercase tracking-wide text-besi-900 shadow-tegas-sm hover:bg-safety-terang"
          >
            Daftar Mitra
          </Link>
        </nav>

        <AksiAkun />
      </div>
    </header>
  );
}
