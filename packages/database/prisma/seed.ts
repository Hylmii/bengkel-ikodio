import { PrismaClient, Prisma } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

// Jam operasional default 08:00 - 17:00 Senin-Sabtu, tutup Minggu.
const jamOperasionalStandar = {
  senin: { buka: "08:00", tutup: "17:00" },
  selasa: { buka: "08:00", tutup: "17:00" },
  rabu: { buka: "08:00", tutup: "17:00" },
  kamis: { buka: "08:00", tutup: "17:00" },
  jumat: { buka: "08:00", tutup: "17:00" },
  sabtu: { buka: "08:00", tutup: "15:00" },
  minggu: { buka: null, tutup: null },
};

interface BibitBengkel {
  nama: string;
  deskripsi: string;
  alamatLengkap: string;
  provinsi: string;
  kota: string;
  kecamatan: string;
  lintang: number;
  bujur: number;
  nomorTelepon: string;
  spesialisasi: "MOTOR" | "MOBIL" | "TRUK" | "ALAT_BERAT" | "UMUM";
  sertifikasi: "RESMI_ATPM" | "UMUM" | "SPESIALIS";
  ratingRataRata: number;
  jumlahUlasan: number;
}

const daftarBengkel: BibitBengkel[] = [
  {
    nama: "AHASS Cahaya Motor Kemang",
    deskripsi:
      "Bengkel resmi sepeda motor Honda dengan mekanik bersertifikat ATPM dan suku cadang asli langsung dari distributor.",
    alamatLengkap: "Jl. Kemang Raya No. 45, Bangka",
    provinsi: "DKI Jakarta",
    kota: "Jakarta Selatan",
    kecamatan: "Mampang Prapatan",
    lintang: -6.2627,
    bujur: 106.8136,
    nomorTelepon: "+622178834521",
    spesialisasi: "MOTOR",
    sertifikasi: "RESMI_ATPM",
    ratingRataRata: 4.7,
    jumlahUlasan: 312,
  },
  {
    nama: "Auto2000 Pondok Indah",
    deskripsi:
      "Dealer dan bengkel resmi Toyota di kawasan Jakarta Selatan. Melayani servis berkala, body repair, dan klaim asuransi.",
    alamatLengkap: "Jl. Metro Pondok Indah Blok IIIB No. 1",
    provinsi: "DKI Jakarta",
    kota: "Jakarta Selatan",
    kecamatan: "Kebayoran Lama",
    lintang: -6.2658,
    bujur: 106.7843,
    nomorTelepon: "+622175011000",
    spesialisasi: "MOBIL",
    sertifikasi: "RESMI_ATPM",
    ratingRataRata: 4.6,
    jumlahUlasan: 528,
  },
  {
    nama: "Bengkel Spesialis Diesel Bintaro",
    deskripsi:
      "Spesialis perbaikan mesin diesel common rail dan turbo untuk Mitsubishi Pajero, Toyota Fortuner, dan Isuzu.",
    alamatLengkap: "Jl. Bintaro Utama Sektor 9 No. 28",
    provinsi: "Banten",
    kota: "Tangerang Selatan",
    kecamatan: "Pondok Aren",
    lintang: -6.2747,
    bujur: 106.7167,
    nomorTelepon: "+622174862110",
    spesialisasi: "MOBIL",
    sertifikasi: "SPESIALIS",
    ratingRataRata: 4.8,
    jumlahUlasan: 189,
  },
  {
    nama: "AHASS Jaya Abadi Setiabudi",
    deskripsi:
      "Bengkel resmi Honda yang melayani motor bebek, matic, dan sport. Antrian online via Ikodio.",
    alamatLengkap: "Jl. HR Rasuna Said Kav. C-12",
    provinsi: "DKI Jakarta",
    kota: "Jakarta Selatan",
    kecamatan: "Setiabudi",
    lintang: -6.2243,
    bujur: 106.8302,
    nomorTelepon: "+622152920331",
    spesialisasi: "MOTOR",
    sertifikasi: "RESMI_ATPM",
    ratingRataRata: 4.5,
    jumlahUlasan: 256,
  },
  {
    nama: "Bengkel Mandiri Truk Cakung",
    deskripsi:
      "Spesialis perawatan dan overhaul truk Hino, Mitsubishi Fuso, dan UD Trucks. Buka 24 jam untuk darurat.",
    alamatLengkap: "Jl. Raya Bekasi KM 23, Cakung",
    provinsi: "DKI Jakarta",
    kota: "Jakarta Timur",
    kecamatan: "Cakung",
    lintang: -6.1789,
    bujur: 106.9436,
    nomorTelepon: "+622146826722",
    spesialisasi: "TRUK",
    sertifikasi: "SPESIALIS",
    ratingRataRata: 4.4,
    jumlahUlasan: 97,
  },
  {
    nama: "Daihatsu Astra Soekarno Hatta",
    deskripsi:
      "Bengkel resmi Daihatsu di Bandung, fasilitas lounge ber-AC dan booking online.",
    alamatLengkap: "Jl. Soekarno-Hatta No. 727",
    provinsi: "Jawa Barat",
    kota: "Bandung",
    kecamatan: "Buahbatu",
    lintang: -6.9492,
    bujur: 107.6519,
    nomorTelepon: "+622287306600",
    spesialisasi: "MOBIL",
    sertifikasi: "RESMI_ATPM",
    ratingRataRata: 4.5,
    jumlahUlasan: 211,
  },
  {
    nama: "Bengkel Maju Jaya Surabaya",
    deskripsi:
      "Bengkel umum mobil dengan harga bersaing, ahli AC dan kelistrikan kendaraan Eropa.",
    alamatLengkap: "Jl. Raya Darmo Permai III No. 18",
    provinsi: "Jawa Timur",
    kota: "Surabaya",
    kecamatan: "Sukomanunggal",
    lintang: -7.2812,
    bujur: 112.6962,
    nomorTelepon: "+62317329845",
    spesialisasi: "MOBIL",
    sertifikasi: "UMUM",
    ratingRataRata: 4.3,
    jumlahUlasan: 142,
  },
  {
    nama: "Yamaha Sentral Jaya Bandung",
    deskripsi:
      "Dealer resmi Yamaha dengan layanan servis kunjung (servis di tempat) untuk wilayah Bandung Raya.",
    alamatLengkap: "Jl. Dr. Djunjunan No. 156",
    provinsi: "Jawa Barat",
    kota: "Bandung",
    kecamatan: "Sukajadi",
    lintang: -6.8946,
    bujur: 107.5905,
    nomorTelepon: "+622286012345",
    spesialisasi: "MOTOR",
    sertifikasi: "RESMI_ATPM",
    ratingRataRata: 4.6,
    jumlahUlasan: 278,
  },
];

const layananMotor = [
  { namaLayanan: "Servis Berkala", deskripsi: "Ganti oli, cek rem, kelistrikan, dan setelan mesin.", hargaMinimum: 75000, hargaMaksimum: 250000, estimasiMenit: 60, kategori: "servis_berkala" },
  { namaLayanan: "Tune Up Lengkap", deskripsi: "Bersih karburator/throttle body, ganti busi, setel klep.", hargaMinimum: 150000, hargaMaksimum: 350000, estimasiMenit: 90, kategori: "tune_up" },
  { namaLayanan: "Ganti Ban", deskripsi: "Pasang ban baru termasuk balancing.", hargaMinimum: 30000, hargaMaksimum: 75000, estimasiMenit: 45, kategori: "ban" },
];

const layananMobil = [
  { namaLayanan: "Servis Berkala 10.000 km", deskripsi: "Ganti oli mesin, filter oli, rotasi ban, dan general check.", hargaMinimum: 650000, hargaMaksimum: 1500000, estimasiMenit: 120, kategori: "servis_berkala" },
  { namaLayanan: "Spooring & Balancing", deskripsi: "Penyetelan sudut kemudi dan keseimbangan roda.", hargaMinimum: 250000, hargaMaksimum: 500000, estimasiMenit: 90, kategori: "ban" },
  { namaLayanan: "Servis AC", deskripsi: "Cek freon, ganti filter kabin, dan pembersihan evaporator.", hargaMinimum: 350000, hargaMaksimum: 1200000, estimasiMenit: 120, kategori: "ac" },
  { namaLayanan: "Body Repair Spot", deskripsi: "Perbaikan ringan body dan pengecatan ulang panel kecil.", hargaMinimum: 750000, hargaMaksimum: 3500000, estimasiMenit: 480, kategori: "body_repair" },
];

const layananTruk = [
  { namaLayanan: "Servis Berkala Truk", deskripsi: "Ganti oli mesin, oli gardan, dan inspeksi kaki-kaki.", hargaMinimum: 1500000, hargaMaksimum: 4500000, estimasiMenit: 240, kategori: "servis_berkala" },
  { namaLayanan: "Overhaul Mesin Diesel", deskripsi: "Bongkar pasang mesin lengkap dengan ganti komponen aus.", hargaMinimum: 12000000, hargaMaksimum: 35000000, estimasiMenit: 2880, kategori: "overhaul" },
  { namaLayanan: "Servis Rem Angin", deskripsi: "Cek sistem rem angin, ganti kampas, dan tes kebocoran.", hargaMinimum: 850000, hargaMaksimum: 2200000, estimasiMenit: 180, kategori: "rem" },
];

interface BibitSparepart {
  nama: string;
  nomorPart: string;
  deskripsi: string;
  merkKendaraan: string[];
  modelKendaraan: string[];
  harga: number;
  stok: number;
  statusStok: "TERSEDIA" | "PRE_ORDER" | "HABIS";
  keaslian: "ORIGINAL" | "OEM" | "AFTERMARKET";
}

const sparepartMotor: BibitSparepart[] = [
  { nama: "Kampas Rem Depan Vario 125", nomorPart: "06455-K59-A11", deskripsi: "Kampas rem cakram depan untuk Honda Vario 125.", merkKendaraan: ["Honda"], modelKendaraan: ["Vario 125", "Vario 150"], harga: 85000, stok: 24, statusStok: "TERSEDIA", keaslian: "ORIGINAL" },
  { nama: "Oli Mesin AHM MPX2 800ml", nomorPart: "08232-M99-K1L", deskripsi: "Oli mesin resmi Honda untuk motor matic.", merkKendaraan: ["Honda"], modelKendaraan: ["Beat", "Vario", "Scoopy", "PCX"], harga: 52000, stok: 80, statusStok: "TERSEDIA", keaslian: "ORIGINAL" },
  { nama: "Busi NGK CPR8EA-9", nomorPart: "CPR8EA-9", deskripsi: "Busi standar untuk motor bebek dan matic 110-150cc.", merkKendaraan: ["Honda", "Yamaha"], modelKendaraan: ["Beat", "Mio", "Vario"], harga: 28000, stok: 120, statusStok: "TERSEDIA", keaslian: "OEM" },
  { nama: "V-Belt Mio M3 125", nomorPart: "B5P-E7641-00", deskripsi: "V-belt original Yamaha untuk Mio M3 125 dan Soul GT.", merkKendaraan: ["Yamaha"], modelKendaraan: ["Mio M3", "Soul GT 125"], harga: 165000, stok: 18, statusStok: "TERSEDIA", keaslian: "ORIGINAL" },
];

const sparepartMobil: BibitSparepart[] = [
  { nama: "Kampas Rem Depan Avanza/Xenia", nomorPart: "04465-BZ100", deskripsi: "Kampas rem depan untuk Toyota Avanza dan Daihatsu Xenia generasi pertama.", merkKendaraan: ["Toyota", "Daihatsu"], modelKendaraan: ["Avanza", "Xenia"], harga: 285000, stok: 12, statusStok: "TERSEDIA", keaslian: "ORIGINAL" },
  { nama: "Filter Oli Toyota Innova", nomorPart: "90915-YZZD4", deskripsi: "Filter oli mesin bensin 2.0L untuk Innova dan Fortuner.", merkKendaraan: ["Toyota"], modelKendaraan: ["Innova", "Fortuner", "Hilux"], harga: 65000, stok: 45, statusStok: "TERSEDIA", keaslian: "ORIGINAL" },
  { nama: "Aki GS Astra MF NS70", nomorPart: "NS70-MF", deskripsi: "Aki bebas perawatan kapasitas 65 Ah untuk mobil bensin/diesel kelas MPV.", merkKendaraan: ["Toyota", "Mitsubishi", "Daihatsu"], modelKendaraan: ["Innova", "Pajero Sport", "Terios"], harga: 1450000, stok: 8, statusStok: "TERSEDIA", keaslian: "OEM" },
  { nama: "Ban Bridgestone Ecopia 185/65 R15", nomorPart: "EP150-18565R15", deskripsi: "Ban hemat bahan bakar untuk LMPV dan sedan kompak.", merkKendaraan: ["Toyota", "Honda", "Daihatsu"], modelKendaraan: ["Avanza", "Xenia", "Mobilio"], harga: 875000, stok: 0, statusStok: "PRE_ORDER", keaslian: "AFTERMARKET" },
  { nama: "Filter Kabin Carbon Innova", nomorPart: "87139-0K070", deskripsi: "Filter AC kabin dengan lapisan karbon aktif.", merkKendaraan: ["Toyota"], modelKendaraan: ["Innova", "Fortuner"], harga: 175000, stok: 22, statusStok: "TERSEDIA", keaslian: "OEM" },
];

const sparepartTruk: BibitSparepart[] = [
  { nama: "Filter Solar Hino Dutro", nomorPart: "23390-OL010", deskripsi: "Filter bahan bakar diesel untuk Hino Dutro 130HD.", merkKendaraan: ["Hino"], modelKendaraan: ["Dutro 130HD", "Dutro 110SD"], harga: 285000, stok: 14, statusStok: "TERSEDIA", keaslian: "ORIGINAL" },
  { nama: "Kampas Kopling Fuso Canter", nomorPart: "ME-521089", deskripsi: "Kampas kopling lengkap untuk Mitsubishi Fuso Canter.", merkKendaraan: ["Mitsubishi"], modelKendaraan: ["Canter HD", "Canter FE"], harga: 2350000, stok: 4, statusStok: "TERSEDIA", keaslian: "ORIGINAL" },
];

function pilihLayanan(spesialisasi: BibitBengkel["spesialisasi"]) {
  if (spesialisasi === "MOTOR") return layananMotor;
  if (spesialisasi === "TRUK") return layananTruk;
  return layananMobil;
}

function pilihSparepart(spesialisasi: BibitBengkel["spesialisasi"]) {
  if (spesialisasi === "MOTOR") return sparepartMotor;
  if (spesialisasi === "TRUK") return sparepartTruk;
  return sparepartMobil;
}

async function buatPenggunaSistem() {
  const sandiAdmin = await argon2.hash("admin12345", { type: argon2.argon2id });
  const sandiMitra = await argon2.hash("mitra12345", { type: argon2.argon2id });
  const sandiPelanggan = await argon2.hash("pelanggan12345", {
    type: argon2.argon2id,
  });

  const admin = await prisma.pengguna.upsert({
    where: { email: "admin@ikodio.id" },
    update: {},
    create: {
      email: "admin@ikodio.id",
      namaLengkap: "Administrator Ikodio",
      kataSandiHash: sandiAdmin,
      peran: "ADMIN",
      emailTerverifikasi: true,
    },
  });

  const mitra = await prisma.pengguna.upsert({
    where: { email: "mitra@ikodio.id" },
    update: {},
    create: {
      email: "mitra@ikodio.id",
      namaLengkap: "Pak Budi Setiawan",
      nomorHp: "+6281234567890",
      kataSandiHash: sandiMitra,
      peran: "PEMILIK_BENGKEL",
      emailTerverifikasi: true,
    },
  });

  const pelanggan = await prisma.pengguna.upsert({
    where: { email: "pelanggan@ikodio.id" },
    update: {},
    create: {
      email: "pelanggan@ikodio.id",
      namaLengkap: "Dewi Lestari",
      nomorHp: "+6281298765432",
      kataSandiHash: sandiPelanggan,
      peran: "PELANGGAN",
      emailTerverifikasi: true,
    },
  });

  return { admin, mitra, pelanggan };
}

async function jalankanSeed() {
  console.log("Memulai seed database Ikodio Bengkel...");

  const { mitra, pelanggan } = await buatPenggunaSistem();
  console.log("Pengguna sistem siap.");

  await prisma.kendaraan.upsert({
    where: { platNomor: "B 1234 ABC" },
    update: {},
    create: {
      penggunaId: pelanggan.id,
      jenis: "MOBIL",
      merk: "Toyota",
      model: "Avanza Veloz",
      tahun: 2021,
      platNomor: "B 1234 ABC",
      warnaKendaraan: "Silver Metallic",
    },
  });

  // Bersihkan bengkel lama hasil seed sebelumnya agar idempoten.
  await prisma.bengkel.deleteMany({
    where: { nama: { in: daftarBengkel.map((b) => b.nama) } },
  });

  for (const bibit of daftarBengkel) {
    const bengkel = await prisma.bengkel.create({
      data: {
        pemilikId: mitra.id,
        nama: bibit.nama,
        deskripsi: bibit.deskripsi,
        alamatLengkap: bibit.alamatLengkap,
        provinsi: bibit.provinsi,
        kota: bibit.kota,
        kecamatan: bibit.kecamatan,
        lintang: bibit.lintang,
        bujur: bibit.bujur,
        nomorTelepon: bibit.nomorTelepon,
        jamOperasional: jamOperasionalStandar as unknown as Prisma.JsonObject,
        spesialisasi: bibit.spesialisasi,
        sertifikasi: bibit.sertifikasi,
        status: "AKTIF",
        ratingRataRata: bibit.ratingRataRata,
        jumlahUlasan: bibit.jumlahUlasan,
      },
    });

    await prisma.layananBengkel.createMany({
      data: pilihLayanan(bibit.spesialisasi).map((l) => ({
        bengkelId: bengkel.id,
        namaLayanan: l.namaLayanan,
        deskripsi: l.deskripsi,
        hargaMinimum: new Prisma.Decimal(l.hargaMinimum),
        hargaMaksimum: new Prisma.Decimal(l.hargaMaksimum),
        estimasiMenit: l.estimasiMenit,
        kategori: l.kategori,
      })),
    });

    await prisma.sparepart.createMany({
      data: pilihSparepart(bibit.spesialisasi).map((s) => ({
        bengkelId: bengkel.id,
        nama: s.nama,
        nomorPart: s.nomorPart,
        deskripsi: s.deskripsi,
        merkKendaraan: s.merkKendaraan,
        modelKendaraan: s.modelKendaraan,
        harga: new Prisma.Decimal(s.harga),
        stok: s.stok,
        statusStok: s.statusStok,
        keaslian: s.keaslian,
      })),
    });

    await prisma.ulasan.create({
      data: {
        bengkelId: bengkel.id,
        penggunaId: pelanggan.id,
        rating: Math.round(bibit.ratingRataRata),
        komentar:
          "Pengerjaan rapi, mekanik komunikatif, dan estimasi biaya sesuai dengan yang diinformasikan di awal.",
      },
    });
  }

  console.log(
    `Selesai. ${daftarBengkel.length} bengkel beserta layanan, sparepart, dan ulasan telah dibuat.`,
  );
}

jalankanSeed()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
