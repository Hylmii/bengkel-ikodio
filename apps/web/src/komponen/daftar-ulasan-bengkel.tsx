"use client";

import { useState } from "react";
import { Star, Flag } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../konteks/sesi";
import {
  ambilUlasanBengkel,
  laporUlasan,
  GalatApi,
  type Ulasan,
} from "../lib/api";

interface Props {
  bengkelId: string;
}

export function DaftarUlasanBengkel({ bengkelId }: Props) {
  const { token, pengguna } = gunakanSesi();
  const [galat, setGalat] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);

  const kueri = useQuery({
    queryKey: ["ulasan", "bengkel", bengkelId],
    queryFn: () => ambilUlasanBengkel(bengkelId, 20),
  });

  const mutLapor = useMutation({
    mutationFn: (p: { id: string; alasan: string }) =>
      laporUlasan(token!, p.id, p.alasan),
    onSuccess: () => {
      setGalat(null);
      setSukses("Laporan terkirim. Tim moderator akan meninjau.");
    },
    onError: (e) =>
      setGalat(e instanceof GalatApi ? e.message : "Gagal mengirim laporan."),
  });

  if (kueri.isLoading) {
    return <p className="text-sm text-besi-600">Memuat ulasan...</p>;
  }

  const ulasanList: Ulasan[] = kueri.data ?? [];
  if (ulasanList.length === 0) {
    return (
      <p className="text-sm text-besi-600">
        Belum ada ulasan untuk bengkel ini.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {galat && (
        <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
          {galat}
        </p>
      )}
      {sukses && (
        <p className="rounded border-tegas border-hijau-700 bg-hijau-100 px-3 py-2 text-sm text-hijau-800">
          {sukses}
        </p>
      )}
      {ulasanList.map((u) => {
        const bolehLapor =
          Boolean(token) && pengguna && pengguna.id !== u.penggunaId;
        return (
          <Kartu key={u.id} className="space-y-2 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {u.pengguna?.namaLengkap ?? "Anonim"}
                </p>
                <p className="text-xs text-besi-500">
                  {new Date(u.dibuatPada).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-1 text-karat-700">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < u.rating ? "fill-current" : ""}`}
                  />
                ))}
              </div>
            </div>
            {u.komentar && <p className="text-sm">{u.komentar}</p>}
            {u.balasan && (
              <div className="rounded border-tegas border-besi-200 bg-krem-100 p-3 text-sm dark:bg-besi-900">
                <p className="text-xs font-semibold uppercase tracking-wide text-besi-600">
                  Tanggapan bengkel
                </p>
                <p className="mt-1">{u.balasan}</p>
              </div>
            )}
            {bolehLapor && (
              <div className="flex justify-end">
                <Tombol
                  varian="garis"
                  ukuran="sm"
                  disabled={mutLapor.isPending}
                  onClick={() => {
                    const alasan = globalThis.prompt(
                      "Mengapa Anda melaporkan ulasan ini?",
                    );
                    if (!alasan || alasan.trim().length < 5) {
                      if (alasan !== null) {
                        setGalat("Alasan minimal 5 karakter.");
                      }
                      return;
                    }
                    mutLapor.mutate({ id: u.id, alasan: alasan.trim() });
                  }}
                >
                  <Flag className="mr-1 h-3 w-3" />
                  Laporkan
                </Tombol>
              </div>
            )}
          </Kartu>
        );
      })}
    </div>
  );
}
