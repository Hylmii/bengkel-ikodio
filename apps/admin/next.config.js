/** @type {import('next').NextConfig} */
const konfigurasi = {
  reactStrictMode: true,
  transpilePackages: ["@repo/ui", "@repo/types", "@repo/utils", "@repo/database"],
};

export default konfigurasi;
