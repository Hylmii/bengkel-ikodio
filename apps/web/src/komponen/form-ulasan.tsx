"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../konteks/sesi";
import { gunakanNotifikasi } from "../konteks/notifikasi";
import { GalatApi, kirimUlasan } from "../lib/api";

interface Props {
  bengkelId: string;
  // Nilai awal saat pelanggan sudah pernah memberi ulasan.
  ratingAwal?: number;
  komentarAwal?: string;
  pernahMengulas?: boolean;
}

// FormUlasan adalah blok inline kecil untuk memberi atau mengubah ulasan.
// Sengaja tanpa modal supaya alur "selesai servis lalu rating" tetap satu tarikan.
export function FormUlasan({
  bengkelId,
  ratingAwal,
  komentarAwal,
  pernahMengulas,
}: Props) {
  const { token } = gunakanSesi();
  const { tampilkan } = gunakanNotifikasi();
  const qc = useQueryClient();
  const [terbuka, setTerbuka] = useState(false);
  const [rating, setRating] = useState<number>(ratingAwal ?? 5);
  const [komentar, setKomentar] = useState<string>(komentarAwal ?? "");

  const mutasi = useMutation({
    mutationFn: () =>
      kirimUlasan(token!, {
        bengkelId,
        rating,
        komentar: komentar.trim() ? komentar.trim() : undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ulasan-saya"] });
      qc.invalidateQueries({ queryKey: ["ulasan-bengkel", bengkelId] });
      qc.invalidateQueries({ queryKey: ["booking-saya"] });
      tampilkan({ jenis: "sukses", pesan: "Ulasan tersimpan" });
      setTerbuka(false);
    },
    onError: (e) => {
      tampilkan({
        jenis: "galat",
        pesan: e instanceof GalatApi ? e.message : "Gagal menyimpan ulasan",
      });
    },
  });

  if (!terbuka) {
    return (
      <div className="flex justify-end">
        <Tombol
          varian="sekunder"
          ukuran="sm"
          onClick={() => setTerbuka(true)}
        >
          {pernahMengulas ? "Ubah Ulasan" : "Beri Ulasan"}
        </Tombol>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded border-tegas border-besi-900 bg-krem/50 p-4 dark:bg-besi-800">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-besi-600">
          Rating
        </span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`Beri ${n} bintang`}
              className="rounded p-0.5 hover:bg-besi-100 dark:hover:bg-besi-700"
            >
              <Star
                className={`h-5 w-5 ${
                  n <= rating
                    ? "fill-safety text-safety"
                    : "text-besi-400"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
      <textarea
        value={komentar}
        onChange={(e) => setKomentar(e.target.value)}
        rows={3}
        maxLength={2000}
        placeholder="Bagikan pengalaman servis Anda (opsional)"
        className="w-full rounded border-tegas border-besi-900 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-karat-500 dark:bg-besi-900"
      />
      {mutasi.isError && (
        <p className="text-xs text-pertalite">
          {mutasi.error instanceof GalatApi
            ? mutasi.error.message
            : "Gagal menyimpan ulasan."}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Tombol
          varian="garis"
          ukuran="sm"
          onClick={() => setTerbuka(false)}
          disabled={mutasi.isPending}
        >
          Batal
        </Tombol>
        <Tombol
          varian="utama"
          ukuran="sm"
          sedangMemuat={mutasi.isPending}
          onClick={() => mutasi.mutate()}
        >
          Simpan
        </Tombol>
      </div>
    </div>
  );
}
