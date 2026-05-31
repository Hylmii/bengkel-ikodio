/** @type {import('next').NextConfig} */
const konfigurasi = {
  reactStrictMode: true,
  // Daftar package internal monorepo yang perlu di-transpile oleh Next.js
  transpilePackages: ["@repo/ui", "@repo/types", "@repo/utils", "@repo/database"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.ikodio.id" },
      { protocol: "https", hostname: "cdn.ikodio.id" },
    ],
  },
};

export default konfigurasi;
