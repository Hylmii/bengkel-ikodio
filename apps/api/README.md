# API Ikodio Bengkel

REST API berbasis **NestJS** yang menjadi pusat data seluruh aplikasi Ikodio.

Tanggung jawab:
- Autentikasi JWT (access + refresh token) untuk pelanggan, bengkel, dan admin
- Endpoint pencarian sparepart berbasis lokasi (PostGIS + Haversine)
- Booking servis dan tracking real-time via WebSocket
- Rate limiting pada endpoint publik
- Integrasi notifikasi WhatsApp dan email

Berjalan pada port **4000**.

## Menjalankan secara lokal

```powershell
copy .env.example .env
npm run dev
```
