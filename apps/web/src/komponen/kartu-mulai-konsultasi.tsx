"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Kartu, KartuHeader, KartuJudul, KartuIsi } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../konteks/sesi";
import { buatChat, GalatApi } from "../lib/api";

interface Props {
  bengkelId: string;
}

export function KartuMulaiKonsultasi({ bengkelId }: Props) {
  const { token, sudahMasuk } = gunakanSesi();
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(false);
  const [pesanAwal, setPesanAwal] = useState("");
  const [judul, setJudul] = useState("");
  const [sedang, setSedang] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function kirim() {
    if (!sudahMasuk || !token) {
      router.push(`/masuk?next=/bengkel/${bengkelId}`);
      return;
    }
    if (pesanAwal.trim().length === 0) {
      setGalat("Pesan tidak boleh kosong.");
      return;
    }
    setSedang(true);
    setGalat(null);
    try {
      const chat = await buatChat(token, {
        bengkelId,
        judulSingkat: judul.trim() || undefined,
        pesanAwal: pesanAwal.trim(),
      });
      router.push(`/akun/chat/${chat.id}`);
    } catch (e) {
      setGalat(e instanceof GalatApi ? e.message : "Gagal memulai konsultasi.");
    } finally {
      setSedang(false);
    }
  }

  return (
    <Kartu kuat>
      <KartuHeader>
        <KartuJudul className="text-base">Konsultasi</KartuJudul>
      </KartuHeader>
      <KartuIsi className="space-y-3">
        <p className="text-sm text-besi-600 dark:text-besi-300">
          Tanya jawab langsung dengan bengkel sebelum booking.
        </p>
        {!terbuka ? (
          <Tombol
            varian="sekunder"
            className="w-full"
            onClick={() => setTerbuka(true)}
          >
            Mulai Konsultasi
          </Tombol>
        ) : (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Topik singkat (opsional)"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              maxLength={120}
              className="w-full rounded-sm border-tegas border-besi-300 bg-krem-50 px-2 py-1 text-sm focus:border-karat-600 focus:outline-none dark:border-besi-600 dark:bg-besi-900"
            />
            <textarea
              placeholder="Tulis pertanyaan Anda..."
              value={pesanAwal}
              onChange={(e) => setPesanAwal(e.target.value)}
              maxLength={2000}
              rows={3}
              className="w-full resize-none rounded-sm border-tegas border-besi-300 bg-krem-50 p-2 text-sm focus:border-karat-600 focus:outline-none dark:border-besi-600 dark:bg-besi-900"
            />
            {galat && <p className="text-xs text-bahaya-600">{galat}</p>}
            <div className="flex gap-2">
              <Tombol
                varian="utama"
                className="flex-1"
                onClick={kirim}
                disabled={sedang}
              >
                {sedang ? "Mengirim..." : "Kirim"}
              </Tombol>
              <Tombol
                varian="garis"
                onClick={() => {
                  setTerbuka(false);
                  setPesanAwal("");
                  setJudul("");
                  setGalat(null);
                }}
                disabled={sedang}
              >
                Batal
              </Tombol>
            </div>
          </div>
        )}
      </KartuIsi>
    </Kartu>
  );
}
