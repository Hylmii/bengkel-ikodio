// Bentuk respon API yang dipakai konsisten di semua endpoint.
// Memudahkan frontend menangani success vs error secara seragam.
export type ResponsSukses<T> = {
  sukses: true;
  data: T;
  pesan?: string;
};

export type ResponsGagal = {
  sukses: false;
  kodeError: string;
  pesan: string;
  detail?: unknown;
};

export type ResponsApi<T> = ResponsSukses<T> | ResponsGagal;

export type Paginasi<T> = {
  data: T[];
  halaman: number;
  perHalaman: number;
  total: number;
  totalHalaman: number;
};
