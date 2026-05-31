"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, LocateFixed, Package } from "lucide-react";
import { Tombol } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { Kartu, KartuIsi } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import { TampilanHarga } from "@repo/ui/tampilan-harga";
import { formatJarak } from "@repo/utils";
import { RADIUS_PENCARIAN, type RadiusPencarian } from "@repo/types";
import { cariSparepart, type RingkasanSparepart } from "../lib/api";

interface Posisi {
  lat: number;
  lng: number;
}

const labelStok: Record<string, "tersedia" | "preorder" | "habis"> = {
  TERSEDIA: "tersedia",
  PRE_ORDER: "preorder",
  HABIS: "habis",
};

export function PencarianSparepart() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [kataKunci, setKataKunci] = useState(searchParams.get("q") ?? "");
  const [kataKunciAktif, setKataKunciAktif] = useState(searchParams.get("q") ?? "");
  const [radius, setRadius] = useState<RadiusPencarian>(
    (Number(searchParams.get("radius") ?? "5") as RadiusPencarian) || 5,
  );
  const [posisi, setPosisi] = useState<Posisi | null>(() => {
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    return lat && lng ? { lat: Number(lat), lng: Number(lng) } : null;
  });
  const [pesanLokasi, setPesanLokasi] = useState<string | null>(null);

  // Sinkron URL.
  useEffect(() => {
    const params = new URLSearchParams();
    if (kataKunciAktif) params.set("q", kataKunciAktif);
    if (posisi) {
      params.set("lat", posisi.lat.toFixed(6));
      params.set("lng", posisi.lng.toFixed(6));
      params.set("radius", String(radius));
    }
    router.replace(`/sparepart?${params.toString()}`, { scroll: false });
  }, [kataKunciAktif, posisi, radius, router]);

  const query = useQuery({
    queryKey: ["sparepart", kataKunciAktif, posisi, radius],
    enabled: kataKunciAktif.trim().length > 0,
    queryFn: () =>
      cariSparepart({
        q: kataKunciAktif.trim(),
        lat: posisi?.lat,
        lng: posisi?.lng,
        radiusKm: posisi ? radius : undefined,
        limit: 40,
      }),
  });

  function mintaLokasi() {
    if (!("geolocation" in navigator)) {
      setPesanLokasi("Browser tidak mendukung geolokasi.");
      return;
    }
    setPesanLokasi("Mendeteksi lokasi...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosisi({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setPesanLokasi(null);
      },
      () => setPesanLokasi("Tidak bisa mengakses lokasi. Periksa izin di browser."),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    );
  }

  function tanganiSubmit(e: React.FormEvent) {
    e.preventDefault();
    setKataKunciAktif(kataKunci.trim());
  }

  return (
    <div className="space-y-6">
      <form onSubmit={tanganiSubmit}>
        <Kartu kuat>
          <KartuIsi className="grid gap-4 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Nama atau nomor part
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-besi-400" />
                <Input
                  value={kataKunci}
                  onChange={(e) => setKataKunci(e.target.value)}
                  placeholder="cth: kampas rem, oli motul, 23456-K59-A10"
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
                Radius
              </label>
              <select
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value) as RadiusPencarian)}
                disabled={!posisi}
                className="h-10 rounded border-tegas border-besi-300 bg-white px-3 text-sm font-semibold disabled:opacity-50 dark:bg-besi-800 dark:border-besi-700"
              >
                {RADIUS_PENCARIAN.map((r) => (
                  <option key={r} value={r}>
                    {r} km
                  </option>
                ))}
              </select>
            </div>

            <Tombol type="button" varian="sekunder" onClick={mintaLokasi}>
              <LocateFixed className="h-4 w-4" />
              {posisi ? "Perbarui Lokasi" : "Pakai Lokasi Saya"}
            </Tombol>

            <Tombol type="submit">
              <Search className="h-4 w-4" />
              Cari
            </Tombol>
          </KartuIsi>
        </Kartu>
      </form>

      {pesanLokasi && <p className="text-sm text-besi-600">{pesanLokasi}</p>}

      {!kataKunciAktif && (
        <Kartu>
          <KartuIsi className="py-12 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-besi-400" />
            <p className="font-heading text-2xl uppercase">Mulai Pencarian</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-besi-600 dark:text-besi-300">
              Masukkan nama part atau nomor part resmi ATPM, lalu tekan tombol cari.
            </p>
          </KartuIsi>
        </Kartu>
      )}

      {query.isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded border-tegas border-besi-200 bg-besi-100 dark:border-besi-700 dark:bg-besi-800"
            />
          ))}
        </div>
      )}

      {query.isError && (
        <p className="text-sm text-pertalite">
          Gagal memuat data: {(query.error as Error).message}
        </p>
      )}

      {query.data && query.data.length === 0 && (
        <Kartu>
          <KartuIsi className="py-10 text-center text-besi-600 dark:text-besi-300">
            Tidak ada hasil untuk &quot;{kataKunciAktif}&quot;. Coba kata kunci yang
            berbeda atau perluas radius pencarian.
          </KartuIsi>
        </Kartu>
      )}

      {query.data && query.data.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {query.data.map((s: RingkasanSparepart) => (
            <Kartu key={s.id} kuat className="h-full">
              <KartuIsi className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading text-lg uppercase leading-tight">
                    {s.nama}
                  </h3>
                  <Badge varian={labelStok[s.status_stok] ?? "netral"}>
                    {s.status_stok.replace("_", " ")}
                  </Badge>
                </div>
                <p className="font-mono text-xs text-besi-500">P/N: {s.nomor_part}</p>
                <div className="flex items-center justify-between border-t-tegas border-besi-200 pt-3 dark:border-besi-700">
                  <TampilanHarga jumlah={s.harga} ukuran="sedang" />
                  <Badge varian="netral">{s.keaslian}</Badge>
                </div>
                <p className="text-sm">
                  <span className="text-besi-500">Tersedia di </span>
                  <a
                    href={`/bengkel/${s.bengkel_id}`}
                    className="font-semibold text-karat-700 hover:underline"
                  >
                    {s.bengkel_nama}
                  </a>
                  <span className="text-besi-500"> — {s.bengkel_kota}</span>
                  {typeof s.jarak_km === "number" && (
                    <span className="ml-1 font-mono text-besi-700 dark:text-besi-300">
                      ({formatJarak(s.jarak_km)})
                    </span>
                  )}
                </p>
              </KartuIsi>
            </Kartu>
          ))}
        </div>
      )}
    </div>
  );
}
