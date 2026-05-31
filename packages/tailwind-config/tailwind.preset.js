// Preset Tailwind dengan tema otomotif industrial Ikodio Bengkel.
// Tema ini direka untuk memberikan kesan kokoh, mekanik, dan khas dunia bengkel:
//   - Oranye karat metalik untuk aksen api las
//   - Abu-abu gelap seperti besi tempa
//   - Kuning safety seperti rambu peringatan bengkel
//
// Cara pakai di tiap app:
//   /** @type {import('tailwindcss').Config} */
//   module.exports = {
//     presets: [require("@repo/tailwind-config")],
//     content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
//   };

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        // Palet warna inti Ikodio Bengkel
        karat: {
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#F97316",
          600: "#D97706", // primary - oranye karat metalik
          700: "#B45309",
          800: "#92400E",
          900: "#78350F",
        },
        besi: {
          50: "#F9FAFB",
          100: "#F3F4F6",
          200: "#E5E7EB",
          300: "#D1D5DB",
          400: "#9CA3AF",
          500: "#6B7280",
          600: "#4B5563",
          700: "#374151",
          800: "#1F2937", // secondary - abu-abu gelap besi tempa
          900: "#111827", // background dark mode - hitam arang
        },
        safety: {
          DEFAULT: "#FACC15", // accent - kuning rambu peringatan
          terang: "#FDE047",
          gelap: "#CA8A04",
        },
        krem: "#FAF7F2", // background light mode - krem industrial
        pertamax: "#16A34A", // success - hijau pertamax
        pertalite: "#DC2626", // danger - merah pertalite
      },
      fontFamily: {
        // Heading: kesan kokoh dan industrial
        heading: ["Bebas Neue", "Oswald", "system-ui", "sans-serif"],
        // Body: clean dan mudah dibaca
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        // Mono: untuk part number dan kode teknis
        mono: ["JetBrains Mono", "monospace"],
      },
      borderRadius: {
        // Sudut sedikit tajam untuk kesan mekanik
        DEFAULT: "0.25rem", // 4px
        md: "0.375rem", // 6px
        lg: "0.5rem", // 8px
      },
      borderWidth: {
        // Border tegas 2px untuk card penting
        tegas: "2px",
      },
      boxShadow: {
        // Hard shadow khas dunia industri, bukan soft shadow modern
        tegas: "4px 4px 0 0 rgba(17, 24, 39, 1)",
        "tegas-sm": "2px 2px 0 0 rgba(17, 24, 39, 1)",
        "tegas-lg": "6px 6px 0 0 rgba(17, 24, 39, 1)",
      },
      backgroundImage: {
        // Tekstur brushed metal subtle untuk hero section
        "brushed-metal":
          "repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 3px), linear-gradient(180deg, #1F2937, #111827)",
      },
    },
  },
  plugins: [],
};
