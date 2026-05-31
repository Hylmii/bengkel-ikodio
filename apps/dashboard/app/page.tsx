import Link from "next/link";
import { LayoutGrid, Package, CalendarClock, Wrench, Star } from "lucide-react";
import { Kartu, KartuIsi, KartuJudul } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

const menuUtama = [
  { href: "/inventory", label: "Inventory Sparepart", ikon: Package },
  { href: "/antrian", label: "Antrian Servis", ikon: CalendarClock },
  { href: "/layanan", label: "Layanan", ikon: Wrench },
  { href: "/ulasan", label: "Ulasan Pelanggan", ikon: Star },
];

export default function HalamanDashboard() {
  return (
    <main className="container mx-auto px-4 py-10">
      <header className="mb-10 flex items-end justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-karat-700">
            Dashboard Pemilik
          </span>
          <h1 className="text-4xl uppercase">Ringkasan Hari Ini</h1>
        </div>
        <Tombol varian="utama">
          <LayoutGrid className="h-4 w-4" />
          Kelola Bengkel
        </Tombol>
      </header>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {menuUtama.map(({ href, label, ikon: Ikon }) => (
          <Link key={href} href={href}>
            <Kartu kuat className="h-full transition hover:-translate-y-0.5">
              <KartuIsi>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-sm border-tegas border-besi-900 bg-safety">
                  <Ikon className="h-5 w-5 text-besi-900" strokeWidth={2} />
                </div>
                <KartuJudul className="text-lg">{label}</KartuJudul>
              </KartuIsi>
            </Kartu>
          </Link>
        ))}
      </div>
    </main>
  );
}
