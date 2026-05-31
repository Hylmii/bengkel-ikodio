/* eslint-disable @typescript-eslint/no-require-imports, no-undef -- file konfigurasi Tailwind (Node CommonJS) */
/** @type {import('tailwindcss').Config} */
const preset = require("@repo/tailwind-config");

module.exports = {
  presets: [preset],
  content: [
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
};
