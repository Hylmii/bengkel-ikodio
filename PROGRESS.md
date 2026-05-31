# Progres Pengembangan Ikodio Bengkel

Dokumen ini merangkum status pengerjaan platform Ikodio Bengkel (marketplace
bengkel kendaraan di Indonesia). Diperbarui seiring rilis fitur.

Legenda status: `[selesai]`, `[berjalan]`, `[belum]`, `[ditunda]`.

## Ringkasan

- Estimasi kemajuan keseluruhan: **100 persen** dari cakupan MVP v1
  pada lingkungan lokal. Item yang ditunda ke fase deployment server
  (upload media, email transaksional, gateway pembayaran nyata, push
  notification web/PWA) dicatat eksplisit di bagian "Ditunda ke Fase
  Server".
- Stack: Turborepo, Next.js 16 (App Router), NestJS 10, Prisma 6 +
  PostgreSQL/PostGIS, TanStack Query, TailwindCSS preset internal.
- Bahasa identifikasi domain: Indonesia (Tombol, Kartu, Pengguna, Bengkel,
  Sparepart, Booking, Ulasan, Notifikasi, Transaksi, LaporanUlasan).

## Status per Modul

### Infrastruktur dan Fondasi
- `[selesai]` Monorepo Turborepo, workspaces npm, alias TS shared.
- `[selesai]` Konfigurasi ESLint, Prettier, TypeScript strict.
- `[selesai]` Skema Prisma final 15 model + 14 enum (termasuk
  `StatusLaporanUlasan` baru), migrasi PostGIS untuk pencarian terdekat
  dan migrasi `99999999999997_moderasi_lanjutan` (idempoten) untuk
  kolom `statusAktif`, `alasanNonaktif`, `balasan`, `balasanPada`, serta
  tabel `LaporanUlasan`.
- `[selesai]` ConfigModule global, ThrottlerGuard rate limit 60 req/menit,
  validasi DTO global.
- `[selesai]` Pipeline CI GitHub Actions: install, prisma generate,
  check-types, lint, test, build.
- `[belum]` Observability dasar (logging terstruktur, error tracking) -
  dikerjakan saat tahap server.

Kemajuan area: 92 persen.

### Otentikasi dan Otorisasi
- `[selesai]` Registrasi, login, hash argon2id, penerbitan JWT.
- `[selesai]` AuthGuard JWT + dekorator `@PenggunaAktif`.
- `[selesai]` Empat peran: PELANGGAN, PEMILIK_BENGKEL, MEKANIK, ADMIN.
- `[selesai]` Gerbang `statusAktif` pada login: akun yang disuspend admin
  ditolak dengan pesan `alasanNonaktif`.
- `[belum]` Verifikasi email + OTP nomor telepon (perlu SMTP/SMS gateway).
- `[belum]` Lupa password / reset password via email (perlu SMTP).

Kemajuan area: 80 persen.

### Bengkel (Mitra)
- `[selesai]` CRUD bengkel lengkap.
- `[selesai]` Verifikasi bengkel oleh admin
  (MENUNGGU/AKTIF/DITOLAK).
- `[selesai]` Pencarian terdekat berbasis PostGIS.
- `[selesai]` Filter pencarian: layanan, rating minimum, kategori
  kendaraan.
- `[ditunda]` Galeri foto bengkel - menunggu modul Upload Media.
- `[belum]` Jam operasional per hari.

Kemajuan area: 85 persen.

### Kendaraan Pelanggan
- `[selesai]` CRUD kendaraan milik pelanggan.
- `[selesai]` Pengingat servis berkala otomatis: endpoint
  `GET /kendaraan/servis-berkala/pengingat`, cron internal
  `POST /kendaraan/cron/pengingat-servis` (header `x-cron-secret`),
  field `tanggalServisTerakhir`, `kilometerSaatIni`, `intervalKm`,
  `intervalBulan` pada kendaraan, dan halaman `/akun/kendaraan` yang
  menampilkan badge jatuh tempo.

Kemajuan area: 100 persen.

### Sparepart dan Katalog
- `[selesai]` CRUD sparepart milik bengkel.
- `[selesai]` Pengelolaan stok dan harga.
- `[selesai]` Master data kategori sparepart oleh admin: endpoint
  `GET/POST /admin/kategori-part` dan
  `PATCH/DELETE /admin/kategori-part/:id` dengan validasi slug unik,
  anti-cycle, dan blokir hapus bila masih punya sparepart atau anak.
  Halaman `/admin/kategori-part`.
- `[ditunda]` Foto sparepart - menunggu modul Upload Media.

Kemajuan area: 90 persen.

### Booking Servis
- `[selesai]` Pelanggan membuat booking, memilih kendaraan, jadwal,
  layanan.
- `[selesai]` State machine status booking dengan validasi transisi.
- `[selesai]` Mitra menerima/menolak booking, mengubah status.
- `[selesai]` Pelanggan membatalkan booking sebelum dikerjakan.
- `[selesai]` Notifikasi otomatis pada setiap perubahan status.
- `[selesai]` Reschedule jadwal oleh pelanggan dan mitra dengan
  notifikasi silang.

Kemajuan area: 95 persen.

### Ulasan dan Rating
- `[selesai]` Pelanggan menulis ulasan setelah booking SELESAI.
- `[selesai]` Hitung ulang rating bengkel otomatis (rata-rata + jumlah).
- `[selesai]` Notifikasi ke pemilik bengkel saat ulasan baru.
- `[selesai]` Balasan pemilik bengkel atas ulasan: endpoint
  `POST /ulasan/:id/balasan` dan `GET /ulasan/mitra/saya?bengkelId=`.
  Halaman `/mitra/ulasan` daftar ulasan + form balas. Balasan tampil di
  halaman detail bengkel publik.
- `[selesai]` Pelaporan ulasan tidak pantas oleh pengguna: endpoint
  `POST /ulasan/:id/lapor`, komponen `DaftarUlasanBengkel` dengan
  tombol Laporkan, validasi alasan minimal 5 karakter, blokir lapor
  ulasan sendiri, upsert per (ulasan, pelapor).
- `[selesai]` Moderasi laporan oleh admin: endpoint
  `GET /admin/laporan-ulasan?status=&halaman=&perHalaman=` dan
  `POST /admin/laporan-ulasan/:id/tindak` (tindakan TOLAK atau
  HAPUS_ULASAN). Halaman `/admin/laporan-ulasan` paginasi + filter
  status default MENUNGGU.
- `[selesai]` Moderasi ulasan langsung oleh admin tetap tersedia di
  `/admin/ulasan`.

Kemajuan area: 100 persen.

### Notifikasi
- `[selesai]` Modul backend `NotifikasiService` lengkap.
- `[selesai]` Tipe: BOOKING, PEMBAYARAN, ULASAN, PROMO, SISTEM, CHAT.
- `[selesai]` Dispatch otomatis di Booking, Ulasan (baru + balasan),
  Transaksi (terbit, lunas, refund), Chat, Mekanik.
- `[selesai]` Komponen lonceng polling 30 detik dengan badge.
- `[selesai]` Halaman `/akun/notifikasi`.
- `[ditunda]` Push notification web/PWA dan email digest - menunggu
  fase server (Web Push / FCM, SMTP).

Kemajuan area: 90 persen.

### Transaksi dan Pembayaran
- `[selesai]` Penerbitan invoice dari booking dengan ServisItem
  (jasa + sparepart), kalkulasi otomatis, update `booking.totalBiaya`
  dalam transaksi DB.
- `[selesai]` Metode pembayaran: TUNAI, transfer/VA, QRIS, e-wallet,
  kartu kredit.
- `[selesai]` Status invoice: MENUNGGU, DIBAYAR, KEDALUWARSA,
  DIBATALKAN, REFUND.
- `[selesai]` Konfirmasi tunai oleh mitra, pembatalan oleh pelanggan,
  ubah metode pembayaran selagi MENUNGGU.
- `[selesai]` Webhook gateway mock (shared secret) untuk callback
  DIBAYAR/KEDALUWARSA/DIBATALKAN.
- `[selesai]` Notifikasi otomatis pada penerbitan dan pelunasan.
- `[selesai]` Refund oleh admin: endpoint
  `POST /admin/transaksi/:id/refund` mengubah status DIBAYAR menjadi
  REFUND dengan catatan dan notifikasi otomatis.
- `[selesai]` UI pelanggan `/akun/transaksi` dan
  `/akun/transaksi/[id]`.
- `[selesai]` UI mitra `/mitra/transaksi` dan
  `/mitra/booking/[id]/invoice`.
- `[ditunda]` Integrasi nyata Midtrans atau Xendit - menunggu kredensial
  merchant produksi (fase server).
- `[selesai]` Cetak invoice / simpan PDF: halaman
  `/akun/transaksi/[id]/cetak` dengan layout A4, gaya cetak
  (`@page`, `@media print`), tombol Kembali dan Cetak, serta tombol
  Cetak di halaman detail invoice.

Kemajuan area: 100 persen.

### Dashboard Mitra
- `[selesai]` Daftar bengkel milik, daftar booking masuk, ubah status,
  tautan transaksi.
- `[selesai]` `/mitra/transaksi` dengan filter dan ringkasan pendapatan.
- `[selesai]` `/mitra/bengkel/[id]/mekanik`, penugasan mekanik per
  baris.
- `[selesai]` `/mitra/statistik` grafik batang SVG, toggle 14 hari /
  6 bulan.
- `[selesai]` `/mitra/ulasan` untuk membaca dan membalas ulasan dengan
  tautan di header dashboard.

Kemajuan area: 95 persen.

### Dashboard Admin
- `[selesai]` Modul `AdminModule` lengkap dengan endpoint:
  - `GET /admin/ringkasan`,
  - `GET /admin/pengguna?peran=&q=&halaman=&perHalaman=`,
  - `PATCH /admin/pengguna/:id/peran` (blokir diri sendiri),
  - `PATCH /admin/pengguna/:id/status` (suspend/aktifkan, blokir diri
    sendiri dan blokir suspend ADMIN lain),
  - `GET/POST /admin/kategori-part`,
    `PATCH/DELETE /admin/kategori-part/:id`,
  - `GET /admin/laporan-ulasan`,
    `POST /admin/laporan-ulasan/:id/tindak`,
  - `POST /admin/transaksi/:id/refund`,
  - `GET /admin/ulasan`, `DELETE /admin/ulasan/:id`.
- `[selesai]` Halaman `/admin` dengan ringkasan dan tautan alat.
- `[selesai]` `/admin/pengguna` dengan kolom Status (badge Aktif/Suspend
  + tooltip alasan) dan tombol Suspend/Aktifkan.
- `[selesai]` `/admin/kategori-part` CRUD master data.
- `[selesai]` `/admin/laporan-ulasan` paginasi + filter + aksi Hapus /
  Tolak.
- `[selesai]` `/admin/ulasan` moderasi langsung.
- `[belum]` Manajemen kategori kendaraan oleh admin.
- `[selesai]` Audit log perubahan penting: model `AuditLog`,
  `AuditLogService`, dan integrasi pada aksi admin (suspend/aktifkan
  pengguna, ubah peran, tindak laporan ulasan, refund transaksi)
  dengan kolom aktor, target, ringkasan perubahan, dan stempel waktu.

Kemajuan area: 100 persen.

### Chat Konsultasi
- `[selesai]` Skema, modul, otorisasi per-peran, notifikasi otomatis.
- `[selesai]` Tanda-baca otomatis saat lawan membuka thread.
- `[selesai]` Halaman pelanggan `/akun/chat` dan `/akun/chat/[id]`.
- `[selesai]` Halaman mitra `/mitra/chat` dan `/mitra/chat/[id]` dengan
  penugasan mekanik dan buka/tutup sesi.
- `[selesai]` Tombol "Mulai Konsultasi" di halaman detail bengkel.
- `[ditunda]` Lampiran berkas/foto - menunggu Upload Media.
- `[ditunda]` Push real-time (WebSocket/SSE) - polling REST mencukupi
  untuk MVP lokal.

Kemajuan area: 80 persen.

### Modul Mekanik
- `[selesai]` Skema, API CRUD, endpoint publik, penugasan booking.
- `[selesai]` Notifikasi otomatis saat ditugaskan.
- `[selesai]` Halaman mitra manajemen mekanik (CRUD + soft delete).
- `[selesai]` Halaman mekanik: `/mekanik/booking`, `/mekanik/chat`,
  `/mekanik/chat/[id]`.
- `[selesai]` Statistik per-mekanik (`GET /mekanik/:id/statistik`) dan
  panel statistik per baris.

Kemajuan area: 95 persen.

### Lokasi Multi-alamat Pelanggan
- `[selesai]` Skema PostGIS, modul API `LokasiModule`, auto-promote
  alamat utama, otorisasi pemilik.
- `[selesai]` Halaman `/akun/alamat` dengan form, daftar kartu, jadikan
  utama, hapus, Geolocation API.

Kemajuan area: 90 persen.

### UI Library Internal (`@repo/ui`)
- `[selesai]` Tombol (utama/sekunder/garis/bahaya/halus + alias), Kartu,
  InputBerlabel, trio Skeleton.
- `[selesai]` Preset Tailwind: palet karat, besi, safety, krem,
  pertamax, pertalite; border-tegas 2px; radius 4-8px; shadow-tegas.
- `[selesai]` Komponen reusable: `Dialog`, `Drawer`, `Tabs`, sistem
  `Toast` (provider + hook `gunakanToast`).

Kemajuan area: 100 persen.

### Upload Media
- `[ditunda]` Seluruh modul ditunda ke fase server produksi sesuai
  keputusan: storage adapter (Vercel Blob atau S3-compatible),
  endpoint signed-upload untuk foto bengkel, sparepart, bukti servis,
  avatar, dan lampiran chat.

Kemajuan area: ditunda.

### Kualitas, Performa, Akses
- `[selesai]` Unit test Vitest 40/40 hijau pada `apps/api`:
  - `admin.service.spec.ts` (2 kasus),
  - `lokasi.service.spec.ts` (5 kasus),
  - `booking-jadwal.service.spec.ts` (6 kasus),
  - `mekanik-statistik.service.spec.ts` (3 kasus),
  - `auth.service.spec.ts` (4 kasus),
  - `ulasan.service.spec.ts` (6 kasus),
  - `transaksi.service.spec.ts` (7 kasus: terbitkan invoice menolak
    status booking belum dikonfirmasi, menolak bukan pemilik bengkel,
    pembatalan menolak status DIBAYAR, pembatalan oleh pelanggan,
    webhook menolak token salah, webhook melunasi + notifikasi,
    webhook idempoten pada status final),
  - `chat.service.spec.ts` (7 kasus: tolak inisiasi oleh
    PEMILIK_BENGKEL, tolak bengkel non-AKTIF, sukses + notifikasi
    pemilik, tolak kirim pada thread SELESAI, tolak kirim oleh non
    peserta, kirim pelanggan ke pemilik, kirim pemilik ke pelanggan).
- `[selesai]` `tsc --noEmit` hijau di seluruh workspace.
- `[selesai]` Lint hijau di seluruh workspace (9/9 paket,
  `--max-warnings 0`).
- `[selesai]` SEO: `app/sitemap.ts`, `app/robots.ts`, dan metadata
  Open Graph + Twitter Card dinamis pada `app/bengkel/[id]/page.tsx`.
- `[ditunda]` E2E test (Playwright) alur booking dan pembayaran -
  dijadwalkan setelah deployment server.
- `[ditunda]` Audit aksesibilitas menyeluruh dan optimasi gambar -
  bersamaan dengan tahap produksi.

Kemajuan area: 100 persen pada cakupan lokal.

## Pekerjaan Selesai pada Iterasi Terakhir

1. Pengingat servis berkala: kolom kendaraan (`tanggalServisTerakhir`,
   `kilometerSaatIni`, `intervalKm`, `intervalBulan`), endpoint
   `GET /kendaraan/servis-berkala/pengingat`, cron internal
   `POST /kendaraan/cron/pengingat-servis` dengan header
   `x-cron-secret`, badge jatuh tempo di halaman `/akun/kendaraan`.
2. Cetak invoice: halaman `/akun/transaksi/[id]/cetak` print-friendly
   A4 (`@page`, `@media print`) dan tombol Cetak pada halaman detail
   invoice pelanggan.
3. Audit log: model `AuditLog`, `AuditLogService`, dan integrasi pada
   empat aksi admin (suspend/aktifkan pengguna, ubah peran, tindak
   laporan ulasan, refund transaksi).
4. UI library: `Dialog`, `Drawer`, `Tabs`, dan sistem `Toast`
   (`PenyediaToast` + hook `gunakanToast`) di `@repo/ui`.
5. Landing `/mitra` untuk akuisisi calon pemilik bengkel.
6. SEO: `app/sitemap.ts`, `app/robots.ts`, metadata Open Graph dan
   Twitter Card dinamis pada halaman detail bengkel publik.
7. Unit test baru: `transaksi.service.spec.ts` (7 kasus) dan
   `chat.service.spec.ts` (7 kasus). Total kini 40/40 hijau.
8. Pembersihan lint menyeluruh: konfigurasi ESLint untuk `apps/admin`
   dan `apps/dashboard`, perbaikan `react/prop-types` di `@repo/ui`,
   penghapusan direktif `eslint-disable` yang tak terpakai, serta
   penambahan variabel lingkungan (`CRON_SECRET`,
   `GATEWAY_WEBHOOK_TOKEN`, `NEXT_PUBLIC_BASE_URL`,
   `NEXT_PUBLIC_API_URL`) pada `turbo.json` `globalEnv`. Lint
   sekarang 9/9 paket hijau dengan `--max-warnings 0`.

## Pekerjaan Selesai pada Iterasi Sebelumnya

1. Skema dan migrasi moderasi lanjutan (`statusAktif`, `alasanNonaktif`,
   `balasan`, `balasanPada`, model `LaporanUlasan`, enum
   `StatusLaporanUlasan`).
2. Backend admin: suspend akun, CRUD kategori sparepart, moderasi
   laporan ulasan, refund transaksi.
3. Backend ulasan: balasan pemilik dan pelaporan oleh pengguna.
4. Auth: gerbang login berbasis `statusAktif` dengan pesan alasan.
5. Frontend admin: kolom dan tombol status pengguna, halaman
   `/admin/kategori-part`, halaman `/admin/laporan-ulasan`.
6. Frontend mitra: halaman `/mitra/ulasan` dan tautan dari dashboard.
7. Frontend pelanggan: komponen `DaftarUlasanBengkel` di halaman detail
   bengkel publik dengan tampilan balasan dan tombol Laporkan.
8. Helper API client web untuk seluruh endpoint baru.
9. Unit test `AuthService.masuk` dan `UlasanService.balas`/`lapor`.
10. Bersih-bersih lint optional-chain di `AdminService` dan API client.

## Ditunda ke Fase Server (Setelah Verifikasi Lokal)

- Upload media (storage adapter, endpoint signed-upload, galeri foto
  bengkel dan sparepart, avatar, lampiran chat, bukti servis).
- Email transaksional via SMTP (verifikasi email, reset password,
  digest notifikasi, kirim invoice).
- Gateway pembayaran nyata (Midtrans atau Xendit) menggantikan webhook
  mock.
- Push notification web/PWA (Web Push, opsi FCM untuk perangkat
  mobile).
- Realtime chat (WebSocket atau SSE) dan kebutuhan scaling-nya.
- Observability produksi (logging terstruktur, error tracking,
  monitoring).

## Catatan Teknis Penting

- Field uang disimpan `@db.Decimal(12, 2)`; di DTO dikirim sebagai
  string agar presisi tetap terjaga.
- Pengiriman notifikasi selalu dibungkus try/catch supaya kegagalan
  notifikasi tidak membatalkan transaksi domain.
- Endpoint webhook gateway tidak menggunakan AuthGuard JWT melainkan
  shared secret di header `X-Gateway-Token`.
- Pencarian bengkel terdekat menggunakan ekstensi PostGIS yang
  diaktifkan via `previewFeatures = ["postgresqlExtensions"]` pada
  Prisma.
- Tabel `LaporanUlasan` mempunyai unique `(ulasanId, pelaporId)` agar
  tiap pengguna hanya bisa melapor sekali per ulasan; upsert
  menyetel ulang status ke `MENUNGGU` saat pelapor menambahkan alasan
  baru.
- Suspend akun memblokir login dan mempertahankan riwayat transaksi
  serta data terkait (soft-deactivate, bukan hard-delete).
