"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  ambilPenggunaSesi,
  ambilToken,
  hapusSesi,
  simpanSesi,
  type PenggunaSesi,
} from "../lib/sesi";

interface KonteksSesi {
  pengguna: PenggunaSesi | null;
  token: string | null;
  sudahMasuk: boolean;
  masuk: (token: string, pengguna: PenggunaSesi) => void;
  keluar: () => void;
}

const Konteks = createContext<KonteksSesi | null>(null);

// Provider sesi: menyimpan & menyebarkan info pengguna login ke seluruh tree.
// Diletakkan di app/providers.tsx agar bisa diakses semua route.
export function PenyediaSesi({ children }: { children: React.ReactNode }) {
  const [pengguna, setPengguna] = useState<PenggunaSesi | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setPengguna(ambilPenggunaSesi());
    setToken(ambilToken());

    const tanganiPerubahan = () => {
      setPengguna(ambilPenggunaSesi());
      setToken(ambilToken());
    };
    window.addEventListener("ikodio:sesi-berubah", tanganiPerubahan);
    window.addEventListener("storage", tanganiPerubahan);
    return () => {
      window.removeEventListener("ikodio:sesi-berubah", tanganiPerubahan);
      window.removeEventListener("storage", tanganiPerubahan);
    };
  }, []);

  const masuk = useCallback((t: string, p: PenggunaSesi) => {
    simpanSesi(t, p);
    setToken(t);
    setPengguna(p);
  }, []);

  const keluar = useCallback(() => {
    hapusSesi();
    setToken(null);
    setPengguna(null);
  }, []);

  return (
    <Konteks.Provider
      value={{ pengguna, token, sudahMasuk: Boolean(pengguna), masuk, keluar }}
    >
      {children}
    </Konteks.Provider>
  );
}

export function gunakanSesi() {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const k = useContext(Konteks);
  if (!k) {
    throw new Error("gunakanSesi harus dipanggil di dalam PenyediaSesi");
  }
  return k;
}
