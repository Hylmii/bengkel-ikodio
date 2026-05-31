import Link from "next/link";
import {
  Store,
  LineChart,
  Users,
  Wallet,
  ShieldCheck,
  Headphones,
  ClipboardList,
  Megaphone,
} from "lucide-react";
import { Tombol } from "@repo/ui/button";
import { Kartu, KartuIsi } from "@repo/ui/card";

// Halaman landing program kemitraan bengkel.
// Tujuan: meyakinkan calon mitra dan mengarahkan ke form pendaftaran di /mitra/daftar.

const manfaatMitra = [
  {
    ikon: Users,
    judul: "Jangkauan Pelanggan Lebih Luas",
    deskripsi:
      "Bengkel Anda tampil di pencarian sparepart dan direktori bengkel nasional, dilihat ribuan pengguna setiap hari.",
  },
  {
    ikon: ClipboardList,
    judul: "Manajemen Booking Terpusat",
    deskripsi:
      "Kelola jadwal servis, antrian, dan penugasan mekanik dari satu dashboard mitra yang sederhana.",
  },
  {
    ikon: LineChart,
    judul: "Statistik dan Laporan",
    deskripsi:
      "Pantau performa bengkel, pendapatan, ulasan pelanggan, dan tren servis secara real-time.",
  },
  {
    ikon: Wallet,
    judul: "Pencairan Cepat",
    deskripsi:
      "Terima pembayaran digital dari pelanggan dan tarik saldo ke rekening bengkel Anda tanpa ribet.",
  },
  {
    ikon: ShieldCheck,
    judul: "Bengkel Terverifikasi",
    deskripsi:
      "Lencana verifikasi resmi Ikodio meningkatkan kepercayaan pelanggan terhadap bengkel Anda.",
  },
  {
    ikon: Headphones,
    judul: "Dukungan Mitra",
    deskripsi:
      "Tim support khusus siap membantu onboarding, pelatihan staf, dan penyelesaian kendala operasional.",
  },
];

const langkahDaftar = [
  {
    nomor: "01",
    judul: "Isi Formulir Pendaftaran",
    deskripsi:
      "Lengkapi data bengkel: nama, alamat, jam operasional, dan spesialisasi servis yang ditawarkan.",
  },
  {
    nomor: "02",
    judul: "Verifikasi Dokumen",
    deskripsi:
      "Tim Ikodio meninjau dokumen legal dan kelayakan bengkel dalam 1-3 hari kerja.",
  },
  {
    nomor: "03",
    judul: "Aktifkan Dashboard",
    deskripsi:
      "Setelah disetujui, akses dashboard mitra, tambah mekanik, dan mulai terima booking.",
  },
];

export default function HalamanMitra() {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brushed-metal text-krem">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-sm border border-safety/60 bg-safety/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-safety">
              Program Kemitraan
            </span>
            <h1 className="mt-4 font-heading text-5xl uppercase leading-none md:text-7xl">
              Jadi Mitra
              <br />
              <span className="text-karat-600">Ikodio Bengkel</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base text-besi-200 md:text-lg">
              Gabungkan bengkel Anda ke ekosistem servis kendaraan terbesar di
              Indonesia. Dapatkan lebih banyak pelanggan, kelola operasional
              lebih rapi, dan tingkatkan pendapatan bengkel.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/mitra/daftar">
                <Tombol varian="utama" ukuran="lg">
                  Daftarkan Bengkel Sekarang
                </Tombol>
              </Link>
              <Link href="/bengkel">
                <Tombol varian="garis" ukuran="lg">
                  Lihat Bengkel Mitra
                </Tombol>
              </Link>
            </div>

            <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-4 text-krem">
              <div className="rounded-sm border-tegas border-besi-700 bg-besi-900/40 p-4">
                <dt className="text-xs uppercase tracking-wide text-besi-300">
                  Bengkel Aktif
                </dt>
                <dd className="mt-1 font-heading text-2xl">1.200+</dd>
              </div>
              <div className="rounded-sm border-tegas border-besi-700 bg-besi-900/40 p-4">
                <dt className="text-xs uppercase tracking-wide text-besi-300">
                  Servis / Bulan
                </dt>
                <dd className="mt-1 font-heading text-2xl">45.000+</dd>
              </div>
              <div className="rounded-sm border-tegas border-besi-700 bg-besi-900/40 p-4">
                <dt className="text-xs uppercase tracking-wide text-besi-300">
                  Provinsi
                </dt>
                <dd className="mt-1 font-heading text-2xl">34</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Manfaat */}
      <section className="container mx-auto px-4 py-16">
        <header className="mb-10 max-w-2xl">
          <h2 className="font-heading text-3xl uppercase md:text-4xl">
            Manfaat Jadi Mitra
          </h2>
          <p className="mt-2 text-besi-600 dark:text-besi-300">
            Semua tools yang Anda butuhkan untuk menjalankan bengkel modern -
            tanpa biaya pendaftaran.
          </p>
        </header>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {manfaatMitra.map(({ ikon: Ikon, judul, deskripsi }) => (
            <Kartu key={judul} kuat className="bg-white dark:bg-besi-800">
              <KartuIsi>
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-sm border-tegas border-besi-900 bg-safety">
                  <Ikon className="h-6 w-6 text-besi-900" strokeWidth={2} />
                </div>
                <h3 className="mb-2 font-heading text-lg uppercase">{judul}</h3>
                <p className="text-sm text-besi-600 dark:text-besi-300">
                  {deskripsi}
                </p>
              </KartuIsi>
            </Kartu>
          ))}
        </div>
      </section>

      {/* Langkah pendaftaran */}
      <section className="border-y-tegas border-besi-900 bg-white py-16 dark:bg-besi-800">
        <div className="container mx-auto px-4">
          <header className="mb-10 max-w-2xl">
            <h2 className="font-heading text-3xl uppercase md:text-4xl">
              Tiga Langkah Mudah
            </h2>
            <p className="mt-2 text-besi-600 dark:text-besi-300">
              Proses pendaftaran cepat dan transparan. Anda bisa mulai menerima
              booking dalam hitungan hari.
            </p>
          </header>

          <ol className="grid gap-5 md:grid-cols-3">
            {langkahDaftar.map(({ nomor, judul, deskripsi }) => (
              <li
                key={nomor}
                className="rounded-md border-tegas border-besi-900 bg-white p-6 shadow-tegas-sm dark:bg-besi-800"
              >
                <span className="font-heading text-4xl text-karat-600">
                  {nomor}
                </span>
                <h3 className="mt-3 font-heading text-lg uppercase">{judul}</h3>
                <p className="mt-2 text-sm text-besi-600 dark:text-besi-300">
                  {deskripsi}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cocok untuk siapa */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          <Kartu kuat>
            <KartuIsi>
              <Store className="mb-3 h-8 w-8 text-karat-600" strokeWidth={2} />
              <h3 className="font-heading text-xl uppercase">
                Bengkel Umum & Spesialis
              </h3>
              <p className="mt-2 text-sm text-besi-600 dark:text-besi-300">
                Bengkel mobil, motor, AC, body repair, elektrikal, sampai
                spesialis transmisi - semua diterima.
              </p>
            </KartuIsi>
          </Kartu>
          <Kartu kuat>
            <KartuIsi>
              <Megaphone
                className="mb-3 h-8 w-8 text-karat-600"
                strokeWidth={2}
              />
              <h3 className="font-heading text-xl uppercase">
                Bengkel Baru atau Sudah Berjalan
              </h3>
              <p className="mt-2 text-sm text-besi-600 dark:text-besi-300">
                Baik bengkel yang baru buka maupun yang sudah punya basis
                pelanggan, semua dapat manfaat promosi dan tools manajemen.
              </p>
            </KartuIsi>
          </Kartu>
        </div>
      </section>

      {/* CTA penutup */}
      <section className="bg-besi-900 py-16 text-krem">
        <div className="container mx-auto flex flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-heading text-3xl uppercase md:text-4xl">
              Siap Tumbuh Bersama Ikodio?
            </h2>
            <p className="mt-2 max-w-xl text-besi-300">
              Pendaftaran gratis, tanpa biaya bulanan. Bayar hanya saat ada
              transaksi yang berhasil.
            </p>
          </div>
          <Link href="/mitra/daftar">
            <Tombol varian="utama" ukuran="lg">
              Daftarkan Bengkel
            </Tombol>
          </Link>
        </div>
      </section>
    </main>
  );
}
