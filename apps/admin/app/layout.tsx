import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Admin Panel", template: "%s | Ikodio Admin" },
  description: "Panel administrasi internal Ikodio Bengkel.",
};

export default function LayoutRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen bg-besi-900 text-krem antialiased">{children}</body>
    </html>
  );
}
