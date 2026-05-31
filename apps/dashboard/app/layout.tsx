import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Dashboard Bengkel", template: "%s | Ikodio Dashboard" },
  description: "Panel kontrol bagi pemilik bengkel mitra Ikodio.",
};

export default function LayoutRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen bg-krem text-besi-900 antialiased">{children}</body>
    </html>
  );
}
