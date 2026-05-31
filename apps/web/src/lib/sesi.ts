// Helper autentikasi sisi client. Token disimpan di localStorage karena
// SPA sederhana; jika nanti perlu SSR autentikasi penuh, ganti ke
// httpOnly cookie via Next.js Route Handler / middleware.

const KUNCI_TOKEN = "ikodio.token";
const KUNCI_PENGGUNA = "ikodio.pengguna";

export interface PenggunaSesi {
  id: string;
  email: string;
  namaLengkap: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

export function ambilToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(KUNCI_TOKEN);
}

export function ambilPenggunaSesi(): PenggunaSesi | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(KUNCI_PENGGUNA);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PenggunaSesi;
  } catch {
    return null;
  }
}

export function simpanSesi(token: string, pengguna: PenggunaSesi) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KUNCI_TOKEN, token);
  window.localStorage.setItem(KUNCI_PENGGUNA, JSON.stringify(pengguna));
  window.dispatchEvent(new CustomEvent("ikodio:sesi-berubah"));
}

export function hapusSesi() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KUNCI_TOKEN);
  window.localStorage.removeItem(KUNCI_PENGGUNA);
  window.dispatchEvent(new CustomEvent("ikodio:sesi-berubah"));
}
