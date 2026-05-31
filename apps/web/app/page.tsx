import Link from "next/link";
import { Search, MapPin, Wrench, ShieldCheck } from "lucide-react";
import { Tombol } from "@repo/ui/button";
import { Kartu, KartuIsi } from "@repo/ui/card";
import { FormPencarianPart } from "../src/komponen/form-pencarian-part";

// Daftar provinsi populer untuk shortcut di hero.
// Statis dulu, nanti diganti dengan data dari API saat sudah siap.
const provinsiPopuler = [
  "DKI Jakarta",
  "Jawa Barat",
  "Jawa Tengah",
  "Jawa Timur",
  "Banten",
  "Bali",
  "Sumatera Utara",
  "Sulawesi Selatan",
];

const fiturUnggulan = [
  {
    ikon: Search,
    judul: "Cari Sparepart Terdekat",
    deskripsi:
      "Input nama part atau scan barcode, langsung ketemu bengkel terdekat yang menyediakan stok.",
  },
  {
    ikon: MapPin,
    judul: "Direktori Bengkel Nasional",
    deskripsi:
      "Ribuan bengkel dari seluruh provinsi - dari resmi ATPM sampai spesialis lokal.",
  },
  {
    ikon: Wrench,
    judul: "Booking dan Tracking Servis",
    deskripsi:
      "Pesan jadwal, pantau status kendaraan secara real-time, dan terima foto progress dari mekanik.",
  },
  {
    ikon: ShieldCheck,
    judul: "Bengkel Terverifikasi",
    deskripsi:
      "Setiap bengkel diverifikasi dokumen legalnya. Ulasan dari pengguna asli yang sudah servis.",
  },
];

export default function HalamanBeranda() {
  return (
    <main>
      <section className="relative overflow-hidden bg-brushed-metal text-krem">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-sm border border-safety/60 bg-safety/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-safety">
              Platform Bengkel Nasional
            </span>
            <h1 className="mt-4 text-5xl uppercase leading-none md:text-7xl">
              Cari Sparepart
              <br />
              <span className="text-karat-600">Terdekat</span> dari Anda
            </h1>
            <p className="mt-6 max-w-2xl text-base text-besi-200 md:text-lg">
              Ikodio Bengkel menyatukan ribuan bengkel di seluruh Indonesia. Bandingkan
              harga, cek stok real-time, dan booking servis tanpa perlu keliling kota.
            </p>

            <div className="mt-10 rounded-md border-tegas border-besi-900 bg-krem p-4 shadow-tegas-lg md:p-6">
              <FormPencarianPart />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-besi-300">
              <span className="font-semibold uppercase tracking-wide">Populer:</span>
              {provinsiPopuler.map((nama) => (
                <Link
                  key={nama}
                  href={`/bengkel?provinsi=${encodeURIComponent(nama)}`}
                  className="rounded-sm border border-besi-700 px-2 py-1 transition hover:border-karat-600 hover:text-karat-500"
                >
                  {nama}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <header className="mb-10 max-w-2xl">
          <h2 className="text-3xl uppercase md:text-4xl">Kenapa Ikodio Bengkel</h2>
          <p className="mt-2 text-besi-600 dark:text-besi-300">
            Dirancang bersama pelaku bengkel di Indonesia. Bukan sekadar marketplace,
            tapi ekosistem lengkap untuk perawatan kendaraan Anda.
          </p>
        </header>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {fiturUnggulan.map(({ ikon: Ikon, judul, deskripsi }) => (
            <Kartu key={judul} kuat className="bg-white dark:bg-besi-800">
              <KartuIsi>
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-sm border-tegas border-besi-900 bg-safety">
                  <Ikon className="h-6 w-6 text-besi-900" strokeWidth={2} />
                </div>
                <h3 className="mb-2 text-lg font-bold uppercase">{judul}</h3>
                <p className="text-sm text-besi-600 dark:text-besi-300">{deskripsi}</p>
              </KartuIsi>
            </Kartu>
          ))}
        </div>
      </section>

      <section className="bg-besi-900 py-16 text-krem">
        <div className="container mx-auto flex flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl uppercase md:text-4xl">Punya Bengkel?</h2>
            <p className="mt-2 max-w-xl text-besi-300">
              Daftarkan bengkel Anda gratis. Kelola inventory, antrian, dan POS dari
              satu dashboard.
            </p>
          </div>
          <Link href="/mitra">
            <Tombol varian="utama" ukuran="lg">
              Daftarkan Bengkel
            </Tombol>
          </Link>
        </div>
      </section>
    </main>
  );
}
