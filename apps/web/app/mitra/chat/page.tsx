"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueries, useQuery } from "@tanstack/react-query";
import { ArrowLeft, MessageCircle } from "lucide-react";

import { Kartu } from "@repo/ui/card";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilBengkelMilikSaya,
  ambilChatBengkel,
  type ChatRingkas,
} from "../../../src/lib/api";

const LABEL_STATUS: Record<string, string> = {
  AKTIF: "Aktif",
  SELESAI: "Selesai",
  DIARSIPKAN: "Diarsipkan",
};

export default function HalamanDaftarChatMitra() {
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const router = useRouter();

  useEffect(() => {
    if (!sudahMasuk) router.replace("/masuk?next=/mitra/chat");
  }, [sudahMasuk, router]);

  useEffect(() => {
    if (
      pengguna &&
      pengguna.peran !== "PEMILIK_BENGKEL" &&
      pengguna.peran !== "ADMIN"
    ) {
      router.replace("/");
    }
  }, [pengguna, router]);

  const qBengkel = useQuery({
    queryKey: ["bengkel-milik-saya"],
    queryFn: () => ambilBengkelMilikSaya(token!),
    enabled: Boolean(token),
  });

  const daftarBengkel = qBengkel.data ?? [];

  const kueriChat = useQueries({
    queries: daftarBengkel.map((b) => ({
      queryKey: ["chat", "bengkel", b.id],
      queryFn: () => ambilChatBengkel(token!, b.id),
      enabled: Boolean(token),
      refetchInterval: 15_000,
    })),
  });

  const semuaChat: ChatRingkas[] = kueriChat
    .flatMap((q) => q.data ?? [])
    .sort(
      (a, b) =>
        new Date(b.diperbaruiPada).getTime() -
        new Date(a.diperbaruiPada).getTime(),
    );

  const sedangMemuat = qBengkel.isLoading || kueriChat.some((q) => q.isLoading);

  return (
    <main className="container mx-auto px-4 py-8">
      <Link
        href="/mitra/dashboard"
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
      >
        <ArrowLeft className="h-4 w-4" /> Dasbor mitra
      </Link>

      <div className="mb-6">
        <h1 className="font-heading text-3xl uppercase tracking-wide">
          Konsultasi Pelanggan
        </h1>
        <p className="text-sm text-besi-600 dark:text-besi-300">
          Pertanyaan dari pelanggan untuk semua bengkel Anda.
        </p>
      </div>

      {sedangMemuat && (
        <p className="text-sm text-besi-600 dark:text-besi-300">Memuat...</p>
      )}

      {!sedangMemuat && semuaChat.length === 0 && (
        <Kartu className="flex flex-col items-center gap-2 py-12 text-center">
          <MessageCircle className="h-10 w-10 text-besi-400" />
          <p className="font-heading text-lg uppercase">
            Belum ada konsultasi masuk
          </p>
        </Kartu>
      )}

      <ul className="flex flex-col gap-3">
        {semuaChat.map((chat) => (
          <li key={chat.id}>
            <Link href={`/mitra/chat/${chat.id}`}>
              <Kartu className="cursor-pointer hover:border-karat-600">
                <div className="flex items-start justify-between gap-3 p-4">
                  <div>
                    <p className="font-heading text-base uppercase tracking-wide">
                      {chat.pelanggan.namaLengkap}
                    </p>
                    <p className="mt-0.5 text-xs uppercase tracking-wide text-besi-500">
                      {chat.bengkel.nama}
                    </p>
                    {chat.judulSingkat && (
                      <p className="mt-1 text-sm text-besi-700 dark:text-besi-200">
                        {chat.judulSingkat}
                      </p>
                    )}
                    {chat.mekanik && (
                      <p className="mt-1 text-xs text-besi-500">
                        Mekanik: {chat.mekanik.namaLengkap}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1 text-xs">
                    <span className="rounded-sm border-tegas border-besi-300 px-2 py-0.5 uppercase">
                      {LABEL_STATUS[chat.status] ?? chat.status}
                    </span>
                    <span className="text-besi-500">
                      {chat._count.pesan} pesan
                    </span>
                  </div>
                </div>
              </Kartu>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
