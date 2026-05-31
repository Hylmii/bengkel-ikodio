import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { BilahNavigasi } from "../src/komponen/bilah-navigasi";

export const metadata: Metadata = {
  title: {
    default: "Ikodio Bengkel - Cari Sparepart Terdekat di Indonesia",
    template: "%s | Ikodio Bengkel",
  },
  description:
    "Platform digital seluruh bengkel Indonesia. Cari sparepart terdekat, booking servis, dan kelola kendaraan dalam satu aplikasi.",
  keywords: [
    "bengkel",
    "sparepart",
    "servis motor",
    "servis mobil",
    "booking bengkel",
    "spare part terdekat",
  ],
  openGraph: {
    title: "Ikodio Bengkel",
    description: "Semua bengkel Indonesia dalam satu genggaman.",
    locale: "id_ID",
    type: "website",
  },
};

export default function LayoutRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen bg-krem text-besi-900 antialiased dark:bg-besi-900 dark:text-krem">
        <Providers>
          <BilahNavigasi />
          {children}
        </Providers>
      </body>
    </html>
  );
}
