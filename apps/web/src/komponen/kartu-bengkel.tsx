import Link from "next/link";
import { Star, MapPin, ArrowRight } from "lucide-react";
import { Kartu, KartuIsi } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import { formatJarak } from "@repo/utils";
import type { RingkasanBengkelTerdekat } from "../lib/api";

// Petakan enum sertifikasi backend ke label yang manusiawi untuk pelanggan.
const labelSertifikasi: Record<string, { teks: string; varian: "tersedia" | "peringatan" | "netral" }> = {
  RESMI_ATPM: { teks: "Resmi ATPM", varian: "tersedia" },
  SPESIALIS: { teks: "Spesialis", varian: "peringatan" },
  UMUM: { teks: "Umum", varian: "netral" },
};

// Kartu ringkasan bengkel di hasil pencarian. Sengaja hindari Image dari Next
// karena domain foto akan bervariasi (CDN, S3, dll) dan sudah diizinkan via
// next.config.js bila perlu dioptimalkan nantinya.
export function KartuBengkel({ data }: { data: RingkasanBengkelTerdekat }) {
  const sertifikasi =
    labelSertifikasi[data.sertifikasi] ??
    ({ teks: "Umum", varian: "netral" } as const);
  const fotoUtama = data.foto?.[0];
  const jarak = typeof data.jarak_km === "number" ? formatJarak(data.jarak_km) : null;

  return (
    <Link href={`/bengkel/${data.id}`} className="group block h-full">
      <Kartu kuat className="h-full overflow-hidden transition group-hover:-translate-y-0.5 group-hover:shadow-tegas-lg">
        <div className="aspect-[16/10] w-full overflow-hidden border-b-tegas border-besi-900 bg-besi-200 dark:bg-besi-800">
          {fotoUtama ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fotoUtama}
              alt={`Foto ${data.nama}`}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-besi-400">
              <span className="font-heading text-lg uppercase tracking-wide">
                Foto Belum Tersedia
              </span>
            </div>
          )}
        </div>

        <KartuIsi className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-heading text-xl uppercase tracking-wide leading-tight">
              {data.nama}
            </h3>
            <Badge varian={sertifikasi.varian}>{sertifikasi.teks}</Badge>
          </div>

          <p className="flex items-start gap-2 text-sm text-besi-600 dark:text-besi-300">
            <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-karat-600" />
            <span>
              {data.kota}, {data.provinsi}
            </span>
          </p>

          <div className="flex items-center justify-between border-t-tegas border-besi-200 pt-3 dark:border-besi-700">
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-safety text-safety" />
              <span className="text-sm font-semibold">
                {data.rating_rata_rata.toFixed(1)}
              </span>
              <span className="text-xs text-besi-500">
                ({data.jumlah_ulasan} ulasan)
              </span>
            </div>
            {jarak && (
              <span className="font-mono text-sm font-bold text-karat-700">
                {jarak}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-sm font-semibold uppercase tracking-wide text-karat-700 group-hover:gap-2">
            Lihat detail
            <ArrowRight className="h-4 w-4 transition" />
          </div>
        </KartuIsi>
      </Kartu>
    </Link>
  );
}
