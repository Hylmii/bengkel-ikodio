// Klien HTTP ringan untuk berkomunikasi dengan NestJS API.
// Sengaja tidak pakai axios supaya bundle web tetap kecil; fetch built-in
// sudah cukup untuk kebutuhan kita (GET sederhana, error JSON seragam).

const BASIS_API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export class GalatApi extends Error {
  kodeHttp: number;
  detail?: unknown;
  constructor(pesan: string, kodeHttp: number, detail?: unknown) {
    super(pesan);
    this.kodeHttp = kodeHttp;
    this.detail = detail;
  }
}

async function ambil<T>(jalur: string, opsi: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASIS_API}${jalur}`, {
    ...opsi,
    headers: { "Content-Type": "application/json", ...(opsi.headers ?? {}) },
    cache: "no-store",
  });

  if (!res.ok) {
    let pesan = `Permintaan gagal (${res.status})`;
    let detail: unknown;
    try {
      const isi = await res.json();
      pesan = isi?.message ?? isi?.pesan ?? pesan;
      detail = isi;
    } catch {
      // body bukan JSON, biarkan pesan default.
    }
    throw new GalatApi(pesan, res.status, detail);
  }

  return res.json() as Promise<T>;
}

// Bentuk respons yang kita harapkan dari endpoint /bengkel/terdekat.
export interface RingkasanBengkelTerdekat {
  id: string;
  nama: string;
  alamat_lengkap: string;
  provinsi: string;
  kota: string;
  spesialisasi: string;
  sertifikasi: string;
  rating_rata_rata: number;
  jumlah_ulasan: number;
  foto: string[];
  jarak_km: number;
}

export interface ParamPencarianBengkel {
  lat: number;
  lng: number;
  radiusKm?: number;
  q?: string;
  limit?: number;
}

export async function cariBengkelTerdekat(p: ParamPencarianBengkel) {
  const qs = new URLSearchParams();
  qs.set("lat", String(p.lat));
  qs.set("lng", String(p.lng));
  if (p.radiusKm) qs.set("radiusKm", String(p.radiusKm));
  if (p.q) qs.set("q", p.q);
  if (p.limit) qs.set("limit", String(p.limit));
  return ambil<RingkasanBengkelTerdekat[]>(`/bengkel/terdekat?${qs.toString()}`);
}

export interface DetailBengkel {
  id: string;
  nama: string;
  deskripsi: string | null;
  alamatLengkap: string;
  provinsi: string;
  kota: string;
  kecamatan: string | null;
  nomorTelepon: string;
  spesialisasi: string;
  sertifikasi: string;
  foto: string[];
  ratingRataRata: number;
  jumlahUlasan: number;
  layanan: Array<{
    id: string;
    namaLayanan: string;
    deskripsi: string | null;
    hargaMinimum: string;
    hargaMaksimum: string | null;
    estimasiMenit: number;
    kategori: string;
  }>;
  ulasan: Array<{
    id: string;
    rating: number;
    komentar: string | null;
    dibuatPada: string;
    pengguna: { namaLengkap: string; fotoProfil: string | null };
  }>;
}

export async function ambilDetailBengkel(id: string) {
  return ambil<DetailBengkel>(`/bengkel/${id}`);
}

// Sparepart
export interface RingkasanSparepart {
  id: string;
  nama: string;
  nomor_part: string;
  harga: string;
  stok: number;
  status_stok: string;
  keaslian: string;
  foto: string[];
  bengkel_id: string;
  bengkel_nama: string;
  bengkel_kota: string;
  jarak_km: number | null;
}

export interface ParamPencarianSparepart {
  q: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  limit?: number;
}

export async function cariSparepart(p: ParamPencarianSparepart) {
  const qs = new URLSearchParams();
  qs.set("q", p.q);
  if (p.lat !== undefined) qs.set("lat", String(p.lat));
  if (p.lng !== undefined) qs.set("lng", String(p.lng));
  if (p.radiusKm) qs.set("radiusKm", String(p.radiusKm));
  if (p.limit) qs.set("limit", String(p.limit));
  return ambil<RingkasanSparepart[]>(`/sparepart/cari?${qs.toString()}`);
}

// ---------- AUTH ----------

export interface MasukDTO {
  email: string;
  kataSandi: string;
}

export interface DaftarDTO {
  email: string;
  kataSandi: string;
  namaLengkap: string;
  nomorHp?: string;
}

export interface HasilAutentikasi {
  token: string;
  pengguna: {
    id: string;
    email: string;
    namaLengkap: string;
    peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
  };
}

export async function masukPengguna(data: MasukDTO) {
  return ambil<HasilAutentikasi>("/auth/masuk", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function daftarPengguna(data: DaftarDTO) {
  return ambil<HasilAutentikasi>("/auth/daftar", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function ambilProfilSaya(token: string) {
  return ambil<{ pengguna: HasilAutentikasi["pengguna"] }>("/auth/saya", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

// ---------- KENDARAAN ----------

export type JenisKendaraan = "MOTOR" | "MOBIL" | "TRUK" | "ALAT_BERAT";

export interface Kendaraan {
  id: string;
  jenis: JenisKendaraan;
  merk: string;
  model: string;
  tahun: number;
  platNomor: string;
  nomorRangka: string | null;
  nomorMesin: string | null;
  warnaKendaraan: string | null;
  kmTerakhir: number | null;
  tanggalServisTerakhir: string | null;
  intervalServisBulan: number | null;
  tanggalServisBerikutnya: string | null;
  pengingatTerkirim: boolean;
  dibuatPada: string;
}

export interface BuatKendaraanDTO {
  jenis: JenisKendaraan;
  merk: string;
  model: string;
  tahun: number;
  platNomor: string;
  nomorRangka?: string;
  nomorMesin?: string;
  warnaKendaraan?: string;
}

export interface UbahServisBerkalaDTO {
  kmTerakhir?: number;
  tanggalServisTerakhir?: string;
  intervalServisBulan?: number;
  tanggalServisBerikutnya?: string;
}

function autHeader(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function ambilKendaraanSaya(token: string) {
  return ambil<Kendaraan[]>("/kendaraan/saya", { headers: autHeader(token) });
}

export async function tambahKendaraan(token: string, data: BuatKendaraanDTO) {
  return ambil<Kendaraan>("/kendaraan", {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}

export async function hapusKendaraan(token: string, id: string) {
  return ambil<{ sukses: boolean }>(`/kendaraan/${id}`, {
    method: "DELETE",
    headers: autHeader(token),
  });
}

export async function ubahServisBerkala(
  token: string,
  id: string,
  data: UbahServisBerkalaDTO,
) {
  return ambil<Kendaraan>(`/kendaraan/${id}/servis-berkala`, {
    method: "PATCH",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}

// ---------- BOOKING ----------

export type StatusBooking =
  | "MENUNGGU_KONFIRMASI"
  | "DITERIMA"
  | "DIAGNOSA"
  | "PENGERJAAN"
  | "QUALITY_CHECK"
  | "SELESAI"
  | "DIBATALKAN";

export interface BuatBookingDTO {
  bengkelId: string;
  kendaraanId: string;
  layananId?: string;
  jadwalServis: string; // ISO-8601
  keluhan?: string;
}

export interface BookingRingkas {
  id: string;
  jadwalServis: string;
  status: StatusBooking;
  keluhan: string | null;
  estimasiBiaya: string | null;
  totalBiaya: string | null;
  catatanMekanik: string | null;
  bengkel: { id: string; nama: string; kota: string; foto: string[] };
  layanan: { id: string; namaLayanan: string } | null;
  kendaraan: { merk: string; model: string; platNomor: string; tahun: number };
}

export async function buatBooking(token: string, data: BuatBookingDTO) {
  return ambil<BookingRingkas>("/booking", {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}

export async function ambilBookingSaya(token: string) {
  return ambil<BookingRingkas[]>("/booking/saya", { headers: autHeader(token) });
}

export async function batalkanBooking(token: string, id: string) {
  return ambil<BookingRingkas>(`/booking/${id}/status`, {
    method: "PATCH",
    headers: autHeader(token),
    body: JSON.stringify({ status: "DIBATALKAN" }),
  });
}

// ---------- MITRA ----------

export type StatusBengkel =
  | "MENUNGGU_VERIFIKASI"
  | "AKTIF"
  | "DITANGGUHKAN"
  | "DITOLAK";

export interface BengkelMitra {
  id: string;
  nama: string;
  status: StatusBengkel;
  kota: string;
  provinsi: string;
  alamatLengkap: string;
  ratingRataRata: number;
  jumlahUlasan: number;
  foto: string[];
  layanan: Array<{ id: string; namaLayanan: string }>;
}

export async function ambilBengkelMilikSaya(token: string) {
  return ambil<BengkelMitra[]>("/bengkel/saya", { headers: autHeader(token) });
}

export interface DaftarBengkelDTO {
  nama: string;
  deskripsi?: string;
  alamatLengkap: string;
  provinsi: string;
  kota: string;
  kecamatan?: string;
  kodePos?: string;
  lintang: number;
  bujur: number;
  nomorTelepon: string;
  jamOperasional: Record<string, { buka: string; tutup: string }>;
  spesialisasi: "MOTOR" | "MOBIL" | "TRUK" | "ALAT_BERAT" | "UMUM";
  sertifikasi?: "RESMI_ATPM" | "UMUM" | "SPESIALIS";
  foto?: string[];
}

export async function daftarkanBengkel(token: string, data: DaftarBengkelDTO) {
  return ambil<BengkelMitra>("/bengkel", {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}

export interface BookingMitra extends BookingRingkas {
  pengguna: { id: string; namaLengkap: string; nomorHp: string | null };
  mekanikId: string | null;
  mekanik: { id: string; namaLengkap: string } | null;
}

export async function ambilBookingUntukBengkel(token: string, bengkelId: string) {
  return ambil<BookingMitra[]>(`/booking/bengkel?bengkelId=${bengkelId}`, {
    headers: autHeader(token),
  });
}

export async function ubahStatusBooking(
  token: string,
  id: string,
  data: { status: StatusBooking; catatanMekanik?: string },
) {
  return ambil<BookingRingkas>(`/booking/${id}/status`, {
    method: "PATCH",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}

// ---------- ADMIN ----------

export interface BengkelAdmin {
  id: string;
  nama: string;
  status: StatusBengkel;
  kota: string;
  provinsi: string;
  alamatLengkap: string;
  nomorTelepon: string;
  spesialisasi: string;
  sertifikasi: string;
  dibuatPada: string;
  pemilik: { id: string; namaLengkap: string; email: string };
}

export async function ambilBengkelMenunggu(token: string) {
  return ambil<BengkelAdmin[]>("/bengkel/admin/menunggu", {
    headers: autHeader(token),
  });
}

export async function ubahStatusBengkel(
  token: string,
  id: string,
  status: StatusBengkel,
) {
  return ambil<BengkelMitra>(`/bengkel/admin/${id}/status`, {
    method: "PATCH",
    headers: autHeader(token),
    body: JSON.stringify({ status }),
  });
}

// ---------- ULASAN ----------

export interface Ulasan {
  id: string;
  penggunaId: string;
  bengkelId: string;
  rating: number;
  komentar: string | null;
  fotoBukti: string[];
  balasan: string | null;
  balasanPada: string | null;
  dibuatPada: string;
  pengguna?: {
    id: string;
    namaLengkap: string;
    fotoProfil: string | null;
  };
}

export interface UlasanSaya extends Ulasan {
  bengkel: { id: string; nama: string; kota: string };
}

export interface BuatUlasanDTO {
  bengkelId: string;
  rating: number;
  komentar?: string;
  fotoBukti?: string[];
}

export async function ambilUlasanBengkel(bengkelId: string, limit?: number) {
  const kueri = limit ? `?limit=${limit}` : "";
  return ambil<Ulasan[]>(`/ulasan/bengkel/${bengkelId}${kueri}`);
}

export async function ambilUlasanSaya(token: string) {
  return ambil<UlasanSaya[]>("/ulasan/saya", { headers: autHeader(token) });
}

export async function kirimUlasan(token: string, data: BuatUlasanDTO) {
  return ambil<Ulasan>("/ulasan", {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}

export async function hapusUlasan(token: string, id: string) {
  return ambil<{ sukses: boolean }>(`/ulasan/${id}`, {
    method: "DELETE",
    headers: autHeader(token),
  });
}

// ---------- NOTIFIKASI ----------

export type JenisNotifikasi =
  | "BOOKING"
  | "PEMBAYARAN"
  | "ULASAN"
  | "PROMO"
  | "SISTEM"
  | "CHAT";

export interface Notifikasi {
  id: string;
  jenis: JenisNotifikasi;
  judul: string;
  isi: string;
  link: string | null;
  sudahDibaca: boolean;
  dibuatPada: string;
}

export interface ParamNotifikasi {
  belumDibaca?: boolean;
  jenis?: JenisNotifikasi;
  limit?: number;
}

export async function ambilNotifikasi(token: string, p: ParamNotifikasi = {}) {
  const qs = new URLSearchParams();
  if (p.belumDibaca) qs.set("belumDibaca", "true");
  if (p.jenis) qs.set("jenis", p.jenis);
  if (p.limit) qs.set("limit", String(p.limit));
  const sufiks = qs.toString() ? `?${qs.toString()}` : "";
  return ambil<Notifikasi[]>(`/notifikasi${sufiks}`, {
    headers: autHeader(token),
  });
}

export async function ambilJumlahNotifikasiBelumDibaca(token: string) {
  return ambil<{ jumlah: number }>("/notifikasi/jumlah-belum-dibaca", {
    headers: autHeader(token),
  });
}

export async function tandaiNotifikasiDibaca(token: string, id: string) {
  return ambil<Notifikasi>(`/notifikasi/${id}/baca`, {
    method: "PATCH",
    headers: autHeader(token),
  });
}

export async function tandaiSemuaNotifikasiDibaca(token: string) {
  return ambil<{ diubah: number }>("/notifikasi/baca-semua", {
    method: "PATCH",
    headers: autHeader(token),
  });
}

export async function hapusNotifikasi(token: string, id: string) {
  return ambil<{ sukses: boolean }>(`/notifikasi/${id}`, {
    method: "DELETE",
    headers: autHeader(token),
  });
}


// ---------- TRANSAKSI ----------

export type MetodePembayaran =
  | "TUNAI"
  | "TRANSFER_BANK"
  | "QRIS"
  | "VA_BCA"
  | "VA_MANDIRI"
  | "VA_BNI"
  | "VA_BRI"
  | "EWALLET_GOPAY"
  | "EWALLET_OVO"
  | "EWALLET_DANA"
  | "EWALLET_SHOPEEPAY"
  | "KARTU_KREDIT";

export type StatusPembayaran =
  | "MENUNGGU"
  | "DIBAYAR"
  | "KEDALUWARSA"
  | "DIBATALKAN"
  | "REFUND";

export type JenisServisItem = "JASA" | "SPAREPART";

export interface ItemInvoiceDTO {
  jenis: JenisServisItem;
  namaItem: string;
  sparepartId?: string;
  kuantitas: number;
  hargaSatuan: string;
  catatan?: string;
}

export interface BuatInvoiceDTO {
  bookingId: string;
  metode: MetodePembayaran;
  items: ItemInvoiceDTO[];
  kadaluarsaMenit?: number;
}

export interface ServisItem {
  id: string;
  jenis: JenisServisItem;
  namaItem: string;
  sparepartId: string | null;
  kuantitas: number;
  hargaSatuan: string;
  subtotal: string;
  catatan: string | null;
}

export interface TransaksiRingkas {
  id: string;
  nomorInvoice: string;
  metode: MetodePembayaran;
  status: StatusPembayaran;
  totalTagihan: string;
  totalDibayar: string;
  kodeReferensi: string | null;
  tanggalBayar: string | null;
  kedaluwarsaPada: string | null;
  dibuatPada: string;
  booking?: {
    id: string;
    jadwalServis: string;
    bengkel?: { id: string; nama: string };
    pengguna?: { id: string; namaLengkap: string };
  };
}

export interface DetailTransaksi extends TransaksiRingkas {
  booking: {
    id: string;
    jadwalServis: string;
    bengkel: { id: string; nama: string; pemilikId: string };
    servisItems: ServisItem[];
    penggunaId: string;
  } & TransaksiRingkas["booking"];
}

export async function buatInvoice(token: string, dto: BuatInvoiceDTO) {
  return ambil<TransaksiRingkas>("/transaksi/invoice", {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify(dto),
  });
}

export async function ambilTransaksiSaya(token: string) {
  return ambil<TransaksiRingkas[]>("/transaksi/saya", {
    headers: autHeader(token),
  });
}

export async function ambilTransaksiBengkel(token: string, bengkelId: string) {
  return ambil<TransaksiRingkas[]>(
    `/transaksi/bengkel?bengkelId=${encodeURIComponent(bengkelId)}`,
    { headers: autHeader(token) },
  );
}

export async function ambilDetailTransaksi(token: string, id: string) {
  return ambil<DetailTransaksi>(`/transaksi/${id}`, {
    headers: autHeader(token),
  });
}

export async function ubahMetodeTransaksi(
  token: string,
  id: string,
  metode: MetodePembayaran,
) {
  return ambil<TransaksiRingkas>(`/transaksi/${id}/metode`, {
    method: "PATCH",
    headers: autHeader(token),
    body: JSON.stringify({ metode }),
  });
}

export async function konfirmasiTunaiTransaksi(token: string, id: string) {
  return ambil<TransaksiRingkas>(`/transaksi/${id}/konfirmasi-tunai`, {
    method: "POST",
    headers: autHeader(token),
  });
}

export async function batalkanTransaksi(token: string, id: string) {
  return ambil<TransaksiRingkas>(`/transaksi/${id}/batal`, {
    method: "POST",
    headers: autHeader(token),
  });
}


// ==================== MEKANIK ====================

export type Spesialisasi = "MOTOR" | "MOBIL" | "TRUK" | "ALAT_BERAT" | "UMUM";

export interface MekanikRingkas {
  id: string;
  bengkelId: string;
  namaLengkap: string;
  nomorTelepon: string | null;
  foto: string | null;
  spesialisasi: Spesialisasi[];
  sertifikat: string[];
  pengalamanTahun: number;
  statusAktif: boolean;
  ratingRataRata: number;
  jumlahUlasan: number;
}

export interface MekanikPublik {
  id: string;
  namaLengkap: string;
  foto: string | null;
  spesialisasi: Spesialisasi[];
  pengalamanTahun: number;
  ratingRataRata: number;
  jumlahUlasan: number;
}

export interface BuatMekanikDTO {
  bengkelId: string;
  namaLengkap: string;
  nomorTelepon?: string;
  foto?: string;
  spesialisasi?: Spesialisasi[];
  sertifikat?: string[];
  pengalamanTahun?: number;
  penggunaId?: string;
}

export interface UbahMekanikDTO {
  namaLengkap?: string;
  nomorTelepon?: string;
  foto?: string;
  spesialisasi?: Spesialisasi[];
  sertifikat?: string[];
  pengalamanTahun?: number;
  statusAktif?: boolean;
}

export async function ambilMekanikPublik(bengkelId: string) {
  return ambil<MekanikPublik[]>(
    `/mekanik/publik?bengkelId=${encodeURIComponent(bengkelId)}`,
  );
}

export async function ambilMekanikBengkel(token: string, bengkelId: string) {
  return ambil<MekanikRingkas[]>(
    `/mekanik?bengkelId=${encodeURIComponent(bengkelId)}`,
    { headers: autHeader(token) },
  );
}

export async function buatMekanik(token: string, data: BuatMekanikDTO) {
  return ambil<MekanikRingkas>("/mekanik", {
    method: "POST",
    headers: { ...autHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function ubahMekanik(
  token: string,
  id: string,
  data: UbahMekanikDTO,
) {
  return ambil<MekanikRingkas>(`/mekanik/${id}`, {
    method: "PATCH",
    headers: { ...autHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function hapusMekanik(token: string, id: string) {
  return ambil<MekanikRingkas>(`/mekanik/${id}`, {
    method: "DELETE",
    headers: autHeader(token),
  });
}

export async function tugaskanMekanik(
  token: string,
  bookingId: string,
  mekanikId: string | null,
) {
  return ambil<unknown>(`/mekanik/booking/${bookingId}/tugaskan`, {
    method: "PATCH",
    headers: { ...autHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({ mekanikId }),
  });
}

// ==================== CHAT KONSULTASI ====================

export type StatusChat = "AKTIF" | "SELESAI" | "DIARSIPKAN";
export type PeranPengirim = "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";

export interface ChatRingkas {
  id: string;
  pelangganId: string;
  bengkelId: string;
  mekanikId: string | null;
  kendaraanId: string | null;
  judulSingkat: string | null;
  status: StatusChat;
  dibuatPada: string;
  diperbaruiPada: string;
  pelanggan: { id: string; namaLengkap: string };
  bengkel: { id: string; nama: string; pemilikId: string };
  mekanik: { id: string; namaLengkap: string; penggunaId: string | null } | null;
  kendaraan:
    | { id: string; merk: string; model: string; platNomor: string }
    | null;
  _count: { pesan: number };
}

export interface PesanChatRingkas {
  id: string;
  chatId: string;
  pengirimId: string;
  isi: string;
  lampiran: string[];
  dibacaPada: string | null;
  dibuatPada: string;
  pengirim: { id: string; namaLengkap: string; peran: PeranPengirim };
}

export interface BuatChatDTO {
  bengkelId: string;
  kendaraanId?: string;
  judulSingkat?: string;
  pesanAwal: string;
}

export async function buatChat(token: string, data: BuatChatDTO) {
  return ambil<ChatRingkas>("/chat", {
    method: "POST",
    headers: { ...autHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function ambilChatSaya(token: string) {
  return ambil<ChatRingkas[]>("/chat/saya", { headers: autHeader(token) });
}

export async function ambilChatBengkel(token: string, bengkelId: string) {
  return ambil<ChatRingkas[]>(
    `/chat/bengkel?bengkelId=${encodeURIComponent(bengkelId)}`,
    { headers: autHeader(token) },
  );
}

export async function ambilChatMekanik(token: string) {
  return ambil<ChatRingkas[]>("/chat/mekanik", { headers: autHeader(token) });
}

export async function ambilDetailChat(token: string, id: string) {
  return ambil<ChatRingkas>(`/chat/${id}`, { headers: autHeader(token) });
}

export async function ambilPesanChat(token: string, id: string, sejak?: string) {
  const qs = sejak ? `?sejak=${encodeURIComponent(sejak)}` : "";
  return ambil<PesanChatRingkas[]>(`/chat/${id}/pesan${qs}`, {
    headers: autHeader(token),
  });
}

export async function kirimPesanChat(
  token: string,
  id: string,
  data: { isi: string; lampiran?: string[] },
) {
  return ambil<PesanChatRingkas>(`/chat/${id}/pesan`, {
    method: "POST",
    headers: { ...autHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function tugaskanMekanikChat(
  token: string,
  id: string,
  mekanikId: string | null,
) {
  return ambil<ChatRingkas>(`/chat/${id}/tugaskan`, {
    method: "PATCH",
    headers: { ...autHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({ mekanikId }),
  });
}

export async function ubahStatusChat(token: string, id: string, status: StatusChat) {
  return ambil<ChatRingkas>(`/chat/${id}/status`, {
    method: "PATCH",
    headers: { ...autHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
}

// ---------- ADMIN ----------

export type PeranPenggunaApi =
  | "PELANGGAN"
  | "PEMILIK_BENGKEL"
  | "MEKANIK"
  | "ADMIN";

export interface RingkasanAdmin {
  pengguna: {
    total: number;
    pelanggan: number;
    pemilikBengkel: number;
    mekanik: number;
  };
  bengkel: {
    total: number;
    aktif: number;
    menunggu: number;
  };
  booking: {
    total: number;
    hariIni: number;
  };
  transaksi: {
    dibayar: number;
  };
}

export interface PenggunaAdmin {
  id: string;
  email: string;
  nomorHp: string | null;
  namaLengkap: string;
  peran: PeranPenggunaApi;
  emailTerverifikasi: boolean;
  statusAktif: boolean;
  alasanNonaktif: string | null;
  dibuatPada: string;
  _count: {
    kendaraan: number;
    booking: number;
    bengkel: number;
  };
}

export interface HalamanPenggunaAdmin {
  data: PenggunaAdmin[];
  halaman: number;
  perHalaman: number;
  total: number;
  totalHalaman: number;
}

export async function ambilRingkasanAdmin(token: string) {
  return ambil<RingkasanAdmin>("/admin/ringkasan", {
    headers: autHeader(token),
  });
}

export async function ambilDaftarPenggunaAdmin(
  token: string,
  opsi: {
    peran?: PeranPenggunaApi;
    q?: string;
    halaman?: number;
    perHalaman?: number;
  } = {},
) {
  const qs = new URLSearchParams();
  if (opsi.peran) qs.set("peran", opsi.peran);
  if (opsi.q?.trim()) qs.set("q", opsi.q.trim());
  if (opsi.halaman) qs.set("halaman", String(opsi.halaman));
  if (opsi.perHalaman) qs.set("perHalaman", String(opsi.perHalaman));
  const sufiks = qs.toString() ? `?${qs.toString()}` : "";
  return ambil<HalamanPenggunaAdmin>(`/admin/pengguna${sufiks}`, {
    headers: autHeader(token),
  });
}

export async function ubahPeranPengguna(
  token: string,
  id: string,
  peran: PeranPenggunaApi,
) {
  return ambil<PenggunaAdmin>(`/admin/pengguna/${id}/peran`, {
    method: "PATCH",
    headers: { ...autHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({ peran }),
  });
}

// ---------- MEKANIK ----------

export interface BookingMekanik {
  id: string;
  jadwalServis: string;
  status: StatusBooking;
  keluhan: string | null;
  estimasiBiaya: string | null;
  totalBiaya: string | null;
  catatanMekanik: string | null;
  bengkel: { id: string; nama: string };
  pengguna: { id: string; namaLengkap: string; nomorHp: string | null };
  kendaraan: { merk: string; model: string; platNomor: string; tahun: number };
  layanan: { id: string; namaLayanan: string } | null;
}

export async function ambilBookingMekanik(token: string) {
  return ambil<BookingMekanik[]>("/booking/mekanik", {
    headers: autHeader(token),
  });
}

// ---------- STATISTIK TRANSAKSI ----------

export interface StatistikTitik {
  kunci: string;
  pendapatan: number;
  jumlahTransaksi: number;
}

export async function ambilStatistikTransaksi(
  token: string,
  bengkelId: string,
  rentang: "mingguan" | "bulanan",
) {
  const qs = new URLSearchParams({ bengkelId, rentang });
  return ambil<StatistikTitik[]>(`/transaksi/statistik?${qs.toString()}`, {
    headers: autHeader(token),
  });
}

// ---------- MODERASI ULASAN (ADMIN) ----------

export interface UlasanAdmin {
  id: string;
  rating: number;
  komentar: string | null;
  dibuatPada: string;
  bengkel: { id: string; nama: string; kota: string };
  pengguna: { id: string; namaLengkap: string };
}

export interface HalamanUlasanAdmin {
  data: UlasanAdmin[];
  halaman: number;
  perHalaman: number;
  total: number;
  totalHalaman: number;
}

export interface OpsiUlasanAdmin {
  q?: string;
  ratingMaks?: number;
  halaman?: number;
  perHalaman?: number;
}

export async function ambilUlasanAdmin(
  token: string,
  opsi: OpsiUlasanAdmin = {},
) {
  const qs = new URLSearchParams();
  if (opsi.q) qs.set("q", opsi.q);
  if (opsi.ratingMaks !== undefined)
    qs.set("ratingMaks", String(opsi.ratingMaks));
  if (opsi.halaman) qs.set("halaman", String(opsi.halaman));
  if (opsi.perHalaman) qs.set("perHalaman", String(opsi.perHalaman));
  const sufiks = qs.toString() ? `?${qs.toString()}` : "";
  return ambil<HalamanUlasanAdmin>(`/admin/ulasan${sufiks}`, {
    headers: autHeader(token),
  });
}

export async function hapusUlasanAdmin(token: string, id: string) {
  return ambil<{ sukses: boolean }>(`/admin/ulasan/${id}`, {
    method: "DELETE",
    headers: autHeader(token),
  });
}

// ---------- ALAMAT (LOKASI) ----------

export interface Alamat {
  id: string;
  label: string;
  alamatLengkap: string;
  provinsi: string | null;
  kota: string | null;
  kecamatan: string | null;
  kodePos: string | null;
  lintang: number;
  bujur: number;
  catatan: string | null;
  isUtama: boolean;
  dibuatPada: string;
  diperbaruiPada: string;
}

export interface BuatAlamatDTO {
  label: string;
  alamatLengkap: string;
  provinsi?: string;
  kota?: string;
  kecamatan?: string;
  kodePos?: string;
  lintang: number;
  bujur: number;
  catatan?: string;
  isUtama?: boolean;
}

export type UbahAlamatDTO = Partial<BuatAlamatDTO>;

export async function ambilAlamatSaya(token: string) {
  return ambil<Alamat[]>("/alamat/saya", { headers: autHeader(token) });
}

export async function tambahAlamat(token: string, data: BuatAlamatDTO) {
  return ambil<Alamat>("/alamat", {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}

export async function ubahAlamat(
  token: string,
  id: string,
  data: UbahAlamatDTO,
) {
  return ambil<Alamat>(`/alamat/${id}`, {
    method: "PATCH",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}

export async function hapusAlamat(token: string, id: string) {
  return ambil<{ sukses: boolean }>(`/alamat/${id}`, {
    method: "DELETE",
    headers: autHeader(token),
  });
}

export async function jadikanAlamatUtama(token: string, id: string) {
  return ambil<Alamat>(`/alamat/${id}/utama`, {
    method: "PATCH",
    headers: autHeader(token),
  });
}

// ---------- RESCHEDULE BOOKING ----------

export async function ubahJadwalBooking(
  token: string,
  id: string,
  jadwalServis: string,
  alasan?: string,
) {
  return ambil<BookingRingkas>(`/booking/${id}/jadwal`, {
    method: "PATCH",
    headers: autHeader(token),
    body: JSON.stringify({ jadwalServis, alasan }),
  });
}

// ---------- STATISTIK MEKANIK ----------

export interface StatistikMekanik {
  mekanikId: string;
  namaLengkap: string;
  ratingRataRata: number;
  jumlahUlasan: number;
  totalBooking: number;
  bookingSelesai: number;
  bookingBerjalan: number;
  bookingBulanIni: number;
  totalNilaiPengerjaan: number | string;
}

export async function ambilStatistikMekanik(token: string, mekanikId: string) {
  return ambil<StatistikMekanik>(`/mekanik/${mekanikId}/statistik`, {
    headers: autHeader(token),
  });
}

// ---------- SUSPEND AKUN ----------

export async function ubahStatusAktifPengguna(
  token: string,
  id: string,
  aktif: boolean,
  alasan?: string,
) {
  return ambil<PenggunaAdmin & { statusAktif: boolean; alasanNonaktif: string | null }>(
    `/admin/pengguna/${id}/status`,
    {
      method: "PATCH",
      headers: autHeader(token),
      body: JSON.stringify({ aktif, alasan }),
    },
  );
}

// ---------- KATEGORI SPAREPART (ADMIN) ----------

export interface KategoriPartAdmin {
  id: string;
  nama: string;
  slug: string;
  ikon: string | null;
  parentId: string | null;
  urutan: number;
  dibuatPada: string;
  parent: { id: string; nama: string } | null;
  _count: { sparepart: number; anak: number };
}

export interface BuatKategoriPartDTO {
  nama: string;
  slug?: string;
  ikon?: string;
  parentId?: string | null;
  urutan?: number;
}
export type UbahKategoriPartDTO = Partial<BuatKategoriPartDTO> & {
  ikon?: string | null;
};

export async function ambilKategoriPartAdmin(token: string) {
  return ambil<KategoriPartAdmin[]>("/admin/kategori-part", {
    headers: autHeader(token),
  });
}
export async function buatKategoriPart(token: string, data: BuatKategoriPartDTO) {
  return ambil<KategoriPartAdmin>("/admin/kategori-part", {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}
export async function ubahKategoriPart(
  token: string,
  id: string,
  data: UbahKategoriPartDTO,
) {
  return ambil<KategoriPartAdmin>(`/admin/kategori-part/${id}`, {
    method: "PATCH",
    headers: autHeader(token),
    body: JSON.stringify(data),
  });
}
export async function hapusKategoriPart(token: string, id: string) {
  return ambil<{ sukses: boolean }>(`/admin/kategori-part/${id}`, {
    method: "DELETE",
    headers: autHeader(token),
  });
}

// ---------- LAPORAN ULASAN (ADMIN) ----------

export type StatusLaporanUlasan =
  | "MENUNGGU"
  | "DITINJAU"
  | "DITOLAK"
  | "DITINDAK";

export interface LaporanUlasanAdmin {
  id: string;
  alasan: string;
  status: StatusLaporanUlasan;
  catatanAdmin: string | null;
  dibuatPada: string;
  pelapor: { id: string; namaLengkap: string; email: string };
  ulasan: {
    id: string;
    rating: number;
    komentar: string | null;
    dibuatPada: string;
    pengguna: { id: string; namaLengkap: string };
    bengkel: { id: string; nama: string };
  };
}

export interface HalamanLaporanUlasan {
  data: LaporanUlasanAdmin[];
  halaman: number;
  perHalaman: number;
  total: number;
  totalHalaman: number;
}

export async function ambilLaporanUlasan(
  token: string,
  opsi: {
    status?: StatusLaporanUlasan;
    halaman?: number;
    perHalaman?: number;
  } = {},
) {
  const qs = new URLSearchParams();
  if (opsi.status) qs.set("status", opsi.status);
  if (opsi.halaman) qs.set("halaman", String(opsi.halaman));
  if (opsi.perHalaman) qs.set("perHalaman", String(opsi.perHalaman));
  const sufiks = qs.toString() ? `?${qs.toString()}` : "";
  return ambil<HalamanLaporanUlasan>(`/admin/laporan-ulasan${sufiks}`, {
    headers: autHeader(token),
  });
}

export async function tindakLaporanUlasan(
  token: string,
  id: string,
  tindakan: "TOLAK" | "HAPUS_ULASAN",
  catatan?: string,
) {
  return ambil<unknown>(`/admin/laporan-ulasan/${id}/tindak`, {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify({ tindakan, catatan }),
  });
}

// ---------- REFUND TRANSAKSI (ADMIN) ----------

export async function refundTransaksiAdmin(
  token: string,
  id: string,
  catatan?: string,
) {
  return ambil<unknown>(`/admin/transaksi/${id}/refund`, {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify({ catatan }),
  });
}

// ---------- ULASAN: BALASAN & LAPORAN (PENGGUNA) ----------

export interface UlasanMitra {
  id: string;
  rating: number;
  komentar: string | null;
  balasan: string | null;
  balasanPada: string | null;
  dibuatPada: string;
  pengguna: { id: string; namaLengkap: string; fotoProfil: string | null };
  bengkel: { id: string; nama: string };
}

export async function ambilUlasanMitra(token: string, bengkelId?: string) {
  const qs = bengkelId ? `?bengkelId=${encodeURIComponent(bengkelId)}` : "";
  return ambil<UlasanMitra[]>(`/ulasan/mitra/saya${qs}`, {
    headers: autHeader(token),
  });
}

export async function balasUlasan(token: string, id: string, isi: string) {
  return ambil<unknown>(`/ulasan/${id}/balasan`, {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify({ isi }),
  });
}

export async function laporUlasan(token: string, id: string, alasan: string) {
  return ambil<unknown>(`/ulasan/${id}/lapor`, {
    method: "POST",
    headers: autHeader(token),
    body: JSON.stringify({ alasan }),
  });
}






