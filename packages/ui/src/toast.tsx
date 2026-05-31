"use client";

import * as React from "react";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "./utils";

type JenisToast = "sukses" | "galat" | "info" | "peringatan";

interface Toast {
  id: string;
  jenis: JenisToast;
  judul: string;
  pesan?: string;
}

interface KonteksToast {
  tampilkan: (t: Omit<Toast, "id"> & { id?: string }) => void;
  tutup: (id: string) => void;
  daftar: Toast[];
}

const Konteks = React.createContext<KonteksToast | null>(null);

interface PropsPenyedia {
  children: React.ReactNode;
  durasiMs?: number;
  posisi?: "kanan-bawah" | "kanan-atas" | "tengah-atas";
}

export function PenyediaToast({
  children,
  durasiMs = 4000,
  posisi = "kanan-bawah",
}: PropsPenyedia) {
  const [daftar, setDaftar] = React.useState<Toast[]>([]);

  const tutup = React.useCallback((id: string) => {
    setDaftar((d) => d.filter((t) => t.id !== id));
  }, []);

  const tampilkan = React.useCallback<KonteksToast["tampilkan"]>(
    (t) => {
      const id = t.id ?? Math.random().toString(36).slice(2);
      setDaftar((d) => [...d, { ...t, id }]);
      setTimeout(() => tutup(id), durasiMs);
    },
    [durasiMs, tutup],
  );

  const nilai = React.useMemo(
    () => ({ tampilkan, tutup, daftar }),
    [tampilkan, tutup, daftar],
  );

  const posisiKelas =
    posisi === "kanan-atas"
      ? "top-4 right-4"
      : posisi === "tengah-atas"
        ? "top-4 left-1/2 -translate-x-1/2"
        : "bottom-4 right-4";

  return (
    <Konteks.Provider value={nilai}>
      {children}
      <div
        className={cn(
          "pointer-events-none fixed z-50 flex w-full max-w-sm flex-col gap-2",
          posisiKelas,
        )}
        role="status"
        aria-live="polite"
      >
        {daftar.map((t) => (
          <ItemToast key={t.id} data={t} onTutup={() => tutup(t.id)} />
        ))}
      </div>
    </Konteks.Provider>
  );
}

const ikon: Record<JenisToast, React.ComponentType<{ className?: string }>> = {
  sukses: CheckCircle2,
  galat: AlertTriangle,
  info: Info,
  peringatan: AlertTriangle,
};

const warna: Record<JenisToast, string> = {
  sukses: "border-pertamax bg-pertamax/10 text-besi-900",
  galat: "border-pertalite bg-pertalite/10 text-besi-900",
  info: "border-besi-900 bg-white text-besi-900",
  peringatan: "border-safety bg-safety/20 text-besi-900",
};

function ItemToast({ data, onTutup }: { data: Toast; onTutup: () => void }) {
  const Ikon = ikon[data.jenis];
  return (
    <div
      className={cn(
        "pointer-events-auto flex items-start gap-3 rounded-md border-tegas p-3 shadow-tegas-sm",
        warna[data.jenis],
      )}
    >
      <Ikon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="flex-1 text-sm">
        <p className="font-semibold uppercase tracking-wide">{data.judul}</p>
        {data.pesan && <p className="mt-0.5 text-besi-700">{data.pesan}</p>}
      </div>
      <button
        type="button"
        aria-label="Tutup notifikasi"
        onClick={onTutup}
        className="text-besi-600 hover:text-besi-900"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function gunakanToast() {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const k = React.useContext(Konteks);
  if (!k) {
    throw new Error("gunakanToast harus dipakai di dalam PenyediaToast");
  }
  return k;
}
