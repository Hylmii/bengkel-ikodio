"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Send, Star } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilUlasanMitra,
  balasUlasan,
  GalatApi,
} from "../../../src/lib/api";

export default function HalamanMitraUlasan() {
  const router = useRouter();
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();
  const [draf, setDraf] = useState<Record<string, string>>({});
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/mitra/ulasan");
      return;
    }
    if (
      pengguna &&
      pengguna.peran !== "PEMILIK_BENGKEL" &&
      pengguna.peran !== "ADMIN"
    ) {
      router.replace("/akun");
    }
  }, [sudahMasuk, pengguna, router]);

  const kueri = useQuery({
    queryKey: ["mitra", "ulasan"],
    queryFn: () => ambilUlasanMitra(token!),
    enabled: Boolean(token && pengguna),
  });

  const mutBalas = useMutation({
    mutationFn: (p: { id: string; isi: string }) =>
      balasUlasan(token!, p.id, p.isi),
    onSuccess: (_d, vars) => {
      setDraf((s) => ({ ...s, [vars.id]: "" }));
      setGalat(null);
      qc.invalidateQueries({ queryKey: ["mitra", "ulasan"] });
    },
    onError: (e) =>
      setGalat(e instanceof GalatApi ? e.message : "Gagal mengirim balasan."),
  });

  if (!token || !pengguna) {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa akses...
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl uppercase tracking-tight">
            Ulasan pelanggan
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Tanggapi ulasan pelanggan untuk meningkatkan kepercayaan.
          </p>
        </div>
        <Link
          href="/mitra/dashboard"
          className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
        >
          <ArrowLeft className="h-4 w-4" /> Dashboard
        </Link>
      </div>

      {galat && (
        <p className="rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
          {galat}
        </p>
      )}

      {kueri.isLoading && <p className="text-sm text-besi-600">Memuat...</p>}

      <div className="space-y-3">
        {kueri.data?.map((u) => (
          <Kartu key={u.id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{u.pengguna.namaLengkap}</p>
                <p className="text-xs text-besi-500">
                  {u.bengkel.nama} &middot;{" "}
                  {new Date(u.dibuatPada).toLocaleDateString("id-ID")}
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

            {u.balasan ? (
              <div className="rounded border-tegas border-besi-200 bg-krem-100 p-3 text-sm dark:bg-besi-900">
                <p className="text-xs font-semibold uppercase text-besi-600">
                  Balasan Anda &middot;{" "}
                  {u.balasanPada
                    ? new Date(u.balasanPada).toLocaleDateString("id-ID")
                    : ""}
                </p>
                <p className="mt-1">{u.balasan}</p>
              </div>
            ) : null}

            <form
              className="flex flex-col gap-2 md:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                const isi = (draf[u.id] ?? "").trim();
                if (!isi) return;
                mutBalas.mutate({ id: u.id, isi });
              }}
            >
              <input
                type="text"
                value={draf[u.id] ?? ""}
                onChange={(e) => setDraf((s) => ({ ...s, [u.id]: e.target.value }))}
                placeholder={u.balasan ? "Perbarui balasan..." : "Tulis balasan..."}
                maxLength={2000}
                className="flex-1 rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 text-sm outline-none dark:bg-besi-900"
              />
              <Tombol
                type="submit"
                varian="utama"
                ukuran="sm"
                disabled={mutBalas.isPending || !(draf[u.id] ?? "").trim()}
              >
                <Send className="mr-1 h-4 w-4" />
                {u.balasan ? "Perbarui" : "Kirim"}
              </Tombol>
            </form>
          </Kartu>
        ))}
        {kueri.data && kueri.data.length === 0 && (
          <p className="text-center text-sm text-besi-600">
            Belum ada ulasan untuk bengkel Anda.
          </p>
        )}
      </div>
    </div>
  );
}
