"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin } from "lucide-react";
import { Tombol } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { RADIUS_PENCARIAN, type RadiusPencarian } from "@repo/types";

// Form pencarian sparepart di hero halaman utama.
// Saat pengguna submit, kita coba minta izin geolocation lalu arahkan
// ke halaman /sparepart dengan query string (kata kunci + radius + posisi).
export function FormPencarianPart() {
  const router = useRouter();
  const [kataKunci, setKataKunci] = useState("");
  const [radius, setRadius] = useState<RadiusPencarian>(5);
  const [sedangMengambilLokasi, setSedangMengambilLokasi] = useState(false);

  function ambilLokasi(): Promise<{ lat: number; lng: number } | null> {
    return new Promise((resolve) => {
      if (!("geolocation" in navigator)) {
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
      );
    });
  }

  async function tanganiSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSedangMengambilLokasi(true);
    const posisi = await ambilLokasi();
    setSedangMengambilLokasi(false);

    const params = new URLSearchParams();
    if (kataKunci.trim()) params.set("q", kataKunci.trim());
    params.set("radius", String(radius));
    if (posisi) {
      params.set("lat", posisi.lat.toFixed(6));
      params.set("lng", posisi.lng.toFixed(6));
    }
    router.push(`/sparepart?${params.toString()}`);
  }

  return (
    <form onSubmit={tanganiSubmit} className="flex flex-col gap-3 md:flex-row">
      <div className="flex flex-1 items-center gap-2 rounded border-tegas border-besi-900 bg-white px-3">
        <Search className="h-5 w-5 text-besi-500" strokeWidth={2} />
        <Input
          value={kataKunci}
          onChange={(e) => setKataKunci(e.target.value)}
          placeholder="Contoh: kampas rem Vario 125, busi NGK..."
          className="border-0 px-0 focus-visible:border-0 focus-visible:ring-0"
          aria-label="Kata kunci sparepart"
        />
      </div>

      <select
        value={radius}
        onChange={(e) => setRadius(Number(e.target.value) as RadiusPencarian)}
        className="h-10 rounded border-tegas border-besi-900 bg-white px-3 text-sm font-semibold uppercase tracking-wide focus:outline-none"
        aria-label="Radius pencarian"
      >
        {RADIUS_PENCARIAN.map((r) => (
          <option key={r} value={r}>
            Radius {r} km
          </option>
        ))}
      </select>

      <Tombol type="submit" ukuran="md" sedangMemuat={sedangMengambilLokasi}>
        <MapPin className="h-4 w-4" strokeWidth={2} />
        Cari Terdekat
      </Tombol>
    </form>
  );
}
