# Ikodio Bengkel

Platform digital yang menyatukan seluruh bengkel di Indonesia dalam satu ekosistem.
Fitur unggulan: **pencarian sparepart terdekat** berdasarkan lokasi pengguna.

## Struktur Monorepo

```
apps/
  web/          → Aplikasi pelanggan (port 3000) - pencarian part, booking, garasi digital
  dashboard/    → Aplikasi pemilik bengkel (port 3001) - inventory, antrian, POS, analitik
  admin/        → Panel admin platform (port 3002) - verifikasi, moderasi, statistik nasional
  api/          → REST API NestJS (port 4000) - sumber kebenaran data + WebSocket realtime

packages/
  ui/                → Komponen UI bersama (shadcn/ui base)
  database/          → Schema Prisma + Prisma Client (PostgreSQL + PostGIS)
  types/             → TypeScript types & Zod schemas bersama
  utils/             → Utility (Haversine, format Rupiah, slug, dll)
  tailwind-config/   → Preset Tailwind dengan tema otomotif industrial
  eslint-config/     → Konfigurasi ESLint bersama
  typescript-config/ → Konfigurasi TypeScript bersama
```

## Stack Teknis

| Lapis           | Teknologi                                       |
| --------------- | ----------------------------------------------- |
| Frontend        | Next.js 16 (App Router), React 19, TailwindCSS  |
| State           | Zustand + TanStack Query                        |
| Form & Validasi | React Hook Form + Zod                           |
| Backend         | NestJS, Socket.io, Passport JWT, Throttler      |
| Database        | PostgreSQL + PostGIS, Prisma ORM                |
| Cache           | Redis (ioredis)                                 |
| Auth            | NextAuth (frontend) + JWT (API)                 |
| Maps            | Leaflet / Mapbox GL JS                          |
| Testing         | Vitest                                          |

## Memulai

```powershell
# 1. Install semua dependency monorepo
npm install

# 2. Setup environment API
copy apps\api\.env.example apps\api\.env

# 3. Generate Prisma Client
npm run db:generate

# 4. Push schema ke database (development)
npm run db:migrate

# 5. Jalankan semua aplikasi
npm run dev

# Atau jalankan aplikasi tertentu saja:
npm run dev:web
npm run dev:dashboard
npm run dev:admin
npm run dev:api
```

## Tema Desain

Tema otomotif industrial - lihat [packages/tailwind-config/tailwind.preset.js](packages/tailwind-config/tailwind.preset.js):

- **Primary** `karat-600` `#D97706` - oranye karat metalik
- **Secondary** `besi-800` `#1F2937` - abu-abu gelap besi tempa
- **Accent** `safety` `#FACC15` - kuning rambu peringatan
- **Success** `pertamax` `#16A34A`
- **Danger** `pertalite` `#DC2626`
- Heading: Bebas Neue / Oswald · Body: Plus Jakarta Sans · Mono: JetBrains Mono
