import { Kartu, KartuIsi, KartuJudul } from "@repo/ui/card";

// Halaman utama panel admin internal Ikodio.
// Akses dibatasi via middleware/next-auth untuk peran ADMIN saja (TODO).
export default function HalamanAdmin() {
  const ringkasan = [
    { label: "Bengkel Menunggu Verifikasi", nilai: 0 },
    { label: "Bengkel Aktif", nilai: 0 },
    { label: "Total Pengguna", nilai: 0 },
    { label: "Booking 24 Jam Terakhir", nilai: 0 },
  ];

  return (
    <main className="container mx-auto px-4 py-10">
      <header className="mb-10">
        <span className="text-xs font-semibold uppercase tracking-widest text-safety">
          Panel Admin
        </span>
        <h1 className="text-4xl uppercase">Ringkasan Platform</h1>
      </header>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {ringkasan.map((r) => (
          <Kartu key={r.label} kuat className="bg-besi-800">
            <KartuIsi>
              <KartuJudul className="text-sm text-besi-300">{r.label}</KartuJudul>
              <p className="mt-2 font-heading text-4xl text-safety">{r.nilai}</p>
            </KartuIsi>
          </Kartu>
        ))}
      </div>
    </main>
  );
}
