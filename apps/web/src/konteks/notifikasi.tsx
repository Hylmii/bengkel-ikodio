"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@repo/ui/utils";

// Sistem notifikasi (toast) internal — tanpa dependency eksternal.
// Penggunaan: const { tampilkan } = gunakanNotifikasi();
//             tampilkan({ jenis: "sukses", pesan: "Tersimpan" });

export type JenisNotifikasi = "sukses" | "galat" | "info";

export interface Notifikasi {
  id: string;
  jenis: JenisNotifikasi;
  pesan: string;
}

interface KontekNotifikasi {
  tampilkan: (n: Omit<Notifikasi, "id">) => void;
}

const Konteks = createContext<KontekNotifikasi | null>(null);

const DURASI_MS = 4000;

export function PenyediaNotifikasi({
  children,
}: {
  children: React.ReactNode;
}) {
  const [antrian, setAntrian] = useState<Notifikasi[]>([]);

  const tutup = useCallback((id: string) => {
    setAntrian((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const tampilkan = useCallback<KontekNotifikasi["tampilkan"]>((n) => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `n-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setAntrian((prev) => [...prev, { ...n, id }]);
  }, []);

  // Auto-dismiss tiap notifikasi setelah DURASI_MS.
  useEffect(() => {
    if (antrian.length === 0) return;
    const timer = window.setTimeout(() => {
      setAntrian((prev) => prev.slice(1));
    }, DURASI_MS);
    return () => window.clearTimeout(timer);
  }, [antrian]);

  const nilai = useMemo(() => ({ tampilkan }), [tampilkan]);

  return (
    <Konteks.Provider value={nilai}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2">
        {antrian.map((n) => (
          <KartuNotifikasi key={n.id} data={n} onTutup={() => tutup(n.id)} />
        ))}
      </div>
    </Konteks.Provider>
  );
}

export function gunakanNotifikasi() {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const konteks = useContext(Konteks);
  if (!konteks) {
    throw new Error("gunakanNotifikasi harus dipakai di dalam PenyediaNotifikasi");
  }
  return konteks;
}

function KartuNotifikasi({
  data,
  onTutup,
}: {
  data: Notifikasi;
  onTutup: () => void;
}) {
  const Ikon =
    data.jenis === "sukses"
      ? CheckCircle2
      : data.jenis === "galat"
        ? AlertTriangle
        : Info;
  const warna =
    data.jenis === "sukses"
      ? "border-safety text-safety"
      : data.jenis === "galat"
        ? "border-pertalite text-pertalite"
        : "border-besi-900 text-besi-900 dark:border-besi-100 dark:text-besi-100";

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto flex items-start gap-3 rounded border-tegas bg-krem-50 px-3 py-2 text-sm shadow-tegas dark:bg-besi-900",
        warna,
      )}
    >
      <Ikon className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1 text-besi-900 dark:text-besi-100">{data.pesan}</p>
      <button
        type="button"
        aria-label="Tutup notifikasi"
        onClick={onTutup}
        className="text-besi-500 hover:text-besi-900 dark:hover:text-besi-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
