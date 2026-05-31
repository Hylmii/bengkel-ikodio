"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { MapPin, LocateFixed, Search } from "lucide-react";
import { Tombol } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { Kartu, KartuIsi } from "@repo/ui/card";
import { RADIUS_PENCARIAN, type RadiusPencarian } from "@repo/types";
import { cariBengkelTerdekat, type RingkasanBengkelTerdekat } from "../lib/api";
import { KartuBengkel } from "./kartu-bengkel";

interface Posisi {
  lat: number;
  lng: number;
}

// Komponen utama halaman /bengkel. Mengelola state pencarian (posisi, radius,
// kata kunci) dan menjalankan query ke API. Diisolasi dari komponen server
// agar bagian statis halaman tetap bisa di-prerender untuk SEO.
export function PencarianBengkel() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");
  const qParam = searchParams.get("q") ?? "";
  const radiusParam = Number(searchParams.get("radius") ?? "5") as RadiusPencarian;

  const [posisi, setPosisi] = useState<Posisi | null>(
    latParam && lngParam ? { lat: Number(latParam), lng: Number(lngParam) } : null,
  );
  const [kataKunci, setKataKunci] = useState(qParam);
  const [radius, setRadius] = useState<RadiusPencarian>(
    RADIUS_PENCARIAN.includes(radiusParam) ? radiusParam : 5,
  );
  const [pesanLokasi, setPesanLokasi] = useState<string | null>(null);

  // Sinkronkan state ke URL supaya hasil pencarian bisa di-share / di-bookmark.
  useEffect(() => {
    const params = new URLSearchParams();
    if (posisi) {
      params.set("lat", posisi.lat.toFixed(6));
      params.set("lng", posisi.lng.toFixed(6));
    }
    if (kataKunci) params.set("q", kataKunci);
    params.set("radius", String(radius));
    router.replace(`/bengkel?${params.toString()}`, { scroll: false });
  }, [posisi, kataKunci, radius, router]);

  const aktif = useMemo(() => Boolean(posisi), [posisi]);

  const query = useQuery({
    queryKey: ["bengkel-terdekat", posisi, radius, kataKunci],
    enabled: aktif,
    queryFn: () =>
      cariBengkelTerdekat({
        lat: posisi!.lat,
        lng: posisi!.lng,
        radiusKm: radius,
        q: kataKunci || undefined,
        limit: 30,
      }),
  });

  function mintaLokasi() {
    if (!("geolocation" in navigator)) {
      setPesanLokasi("Browser Anda tidak mendukung geolokasi.");
      return;
    }
    setPesanLokasi("Mendeteksi lokasi Anda...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosisi({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setPesanLokasi(null);
      },
      () => setPesanLokasi("Tidak bisa mengakses lokasi. Coba aktifkan izin lokasi di browser."),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    );
  }

  return (
    <div className="space-y-6">
      <Kartu kuat>
        <KartuIsi className="grid gap-4 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-700 dark:text-besi-300">
              Nama bengkel (opsional)
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-besi-400" />
              <Input
                value={kataKunci}
                onChange={(e) => setKataKunci(e.target.value)}
                placeholder="cth: bengkel honda, ahass, daihatsu"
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
              className="h-10 rounded border-tegas border-besi-300 bg-white px-3 text-sm font-semibold dark:bg-besi-800 dark:border-besi-700"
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
        </KartuIsi>
      </Kartu>

      {posisi && (
        <p className="flex items-center gap-2 text-sm text-besi-600 dark:text-besi-300">
          <MapPin className="h-4 w-4 text-karat-600" />
          Mencari dalam radius {radius} km dari koordinat {posisi.lat.toFixed(4)},{" "}
          {posisi.lng.toFixed(4)}.
        </p>
      )}

      {pesanLokasi && (
        <p className="text-sm text-pertalite">{pesanLokasi}</p>
      )}

      {!posisi && (
        <Kartu>
          <KartuIsi className="py-12 text-center">
            <MapPin className="mx-auto mb-3 h-10 w-10 text-besi-400" />
            <p className="font-heading text-2xl uppercase">Aktifkan Lokasi Anda</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-besi-600 dark:text-besi-300">
              Kami menggunakan lokasi Anda untuk menampilkan bengkel mitra yang
              benar-benar dekat, lengkap dengan estimasi jarak tempuh.
            </p>
            <Tombol className="mt-5" onClick={mintaLokasi}>
              <LocateFixed className="h-4 w-4" />
              Bagikan Lokasi Saya
            </Tombol>
          </KartuIsi>
        </Kartu>
      )}

      {query.isLoading && aktif && <DaftarKerangka />}

      {query.isError && (
        <p className="text-sm text-pertalite">
          Gagal memuat data bengkel: {(query.error as Error).message}
        </p>
      )}

      {query.data && query.data.length === 0 && (
        <Kartu>
          <KartuIsi className="py-10 text-center text-besi-600 dark:text-besi-300">
            Belum ada bengkel mitra dalam radius {radius} km. Coba perbesar radius
            atau gunakan kata kunci yang lebih umum.
          </KartuIsi>
        </Kartu>
      )}

      {query.data && query.data.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {query.data.map((b: RingkasanBengkelTerdekat) => (
            <KartuBengkel key={b.id} data={b} />
          ))}
        </div>
      )}
    </div>
  );
}

function DaftarKerangka() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-48 animate-pulse rounded border-tegas border-besi-200 bg-besi-100 dark:border-besi-700 dark:bg-besi-800"
        />
      ))}
    </div>
  );
}
