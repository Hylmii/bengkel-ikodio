import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Phone, Star, Clock, Wrench } from "lucide-react";
import { Kartu, KartuHeader, KartuJudul, KartuIsi } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import { Tombol } from "@repo/ui/button";
import { TampilanHarga } from "@repo/ui/tampilan-harga";
import { ambilDetailBengkel } from "../../../src/lib/api";
import { KartuMulaiKonsultasi } from "../../../src/komponen/kartu-mulai-konsultasi";
import { DaftarUlasanBengkel } from "../../../src/komponen/daftar-ulasan-bengkel";

interface PropsHalaman {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PropsHalaman): Promise<Metadata> {
  const { id } = await params;
  try {
    const data = await ambilDetailBengkel(id);
    const deskripsi =
      data.deskripsi ?? `Detail bengkel ${data.nama} di ${data.kota}.`;
    return {
      title: data.nama,
      description: deskripsi,
      openGraph: {
        title: data.nama,
        description: deskripsi,
        type: "website",
        images: data.foto?.length ? [{ url: data.foto[0]! }] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: data.nama,
        description: deskripsi,
      },
    };
  } catch {
    return { title: "Bengkel tidak ditemukan" };
  }
}

// Halaman detail bengkel: dirender di server karena kontennya statis per ID
// dan baik untuk SEO. Data dinamis (booking, ulasan terbaru) bisa ditambahkan
// nanti via komponen client terpisah.
export default async function HalamanDetailBengkel({ params }: PropsHalaman) {
  const { id } = await params;
  let data;
  try {
    data = await ambilDetailBengkel(id);
  } catch {
    notFound();
  }

  if (!data) notFound();

  const fotoUtama = data.foto?.[0];

  return (
    <main className="container mx-auto px-4 py-10">
      <article className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <section>
          <div className="mb-6 aspect-[16/9] w-full overflow-hidden rounded border-tegas border-besi-900 bg-besi-200 shadow-tegas dark:bg-besi-800">
            {fotoUtama ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fotoUtama} alt={data.nama} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-besi-400">
                <span className="font-heading text-2xl uppercase">Foto Belum Tersedia</span>
              </div>
            )}
          </div>

          <header className="mb-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge varian={data.sertifikasi === "RESMI_ATPM" ? "tersedia" : "netral"}>
                {data.sertifikasi.replace("_", " ")}
              </Badge>
              <Badge varian="netral">{data.spesialisasi}</Badge>
            </div>
            <h1 className="font-heading text-4xl uppercase tracking-wide md:text-5xl">
              {data.nama}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-besi-600 dark:text-besi-300">
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-safety text-safety" />
                <strong className="text-besi-900 dark:text-krem">
                  {data.ratingRataRata.toFixed(1)}
                </strong>
                ({data.jumlahUlasan} ulasan)
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-karat-600" />
                {data.kota}, {data.provinsi}
              </span>
            </div>
          </header>

          {data.deskripsi && (
            <p className="mb-8 text-besi-700 dark:text-besi-200">{data.deskripsi}</p>
          )}

          <section className="mb-8">
            <h2 className="mb-3 font-heading text-2xl uppercase">Daftar Layanan</h2>
            {data.layanan.length === 0 ? (
              <p className="text-sm text-besi-500">Layanan belum didaftarkan.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {data.layanan.map((l) => (
                  <Kartu key={l.id}>
                    <KartuHeader>
                      <KartuJudul className="text-base">{l.namaLayanan}</KartuJudul>
                    </KartuHeader>
                    <KartuIsi className="space-y-2">
                      {l.deskripsi && (
                        <p className="text-sm text-besi-600 dark:text-besi-300">
                          {l.deskripsi}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <TampilanHarga jumlah={l.hargaMinimum} ukuran="sedang" />
                        <span className="flex items-center gap-1 text-xs text-besi-500">
                          <Clock className="h-3.5 w-3.5" />
                          {l.estimasiMenit} mnt
                        </span>
                      </div>
                    </KartuIsi>
                  </Kartu>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 font-heading text-2xl uppercase">Ulasan Terbaru</h2>
            <DaftarUlasanBengkel bengkelId={data.id} />
          </section>
        </section>

        <aside className="space-y-4">
          <Kartu kuat>
            <KartuHeader>
              <KartuJudul className="text-base">Booking Servis</KartuJudul>
            </KartuHeader>
            <KartuIsi className="space-y-3">
              <p className="text-sm text-besi-600 dark:text-besi-300">
                Reservasi jadwal langsung. Konfirmasi cepat dari bengkel.
              </p>
              <Link href={`/bengkel/${data.id}/booking`}>
                <Tombol varian="utama" className="w-full">
                  Pesan Sekarang
                </Tombol>
              </Link>
            </KartuIsi>
          </Kartu>

          <KartuMulaiKonsultasi bengkelId={data.id} />

          <Kartu kuat>
            <KartuHeader>
              <KartuJudul className="text-base">Informasi Kontak</KartuJudul>
            </KartuHeader>
            <KartuIsi className="space-y-3 text-sm">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-karat-600" />
                <span>{data.alamatLengkap}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-karat-600" />
                <a href={`tel:${data.nomorTelepon}`} className="font-semibold hover:underline">
                  {data.nomorTelepon}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-karat-600" />
                Spesialisasi: {data.spesialisasi}
              </p>
            </KartuIsi>
          </Kartu>
        </aside>
      </article>
    </main>
  );
}
