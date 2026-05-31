"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../../src/konteks/sesi";
import { UtasChat } from "../../../../src/komponen/utas-chat";
import {
  ambilDetailChat,
  ambilMekanikBengkel,
  tugaskanMekanikChat,
  ubahStatusChat,
  type StatusChat,
} from "../../../../src/lib/api";

export default function HalamanDetailChatMitra() {
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const qc = useQueryClient();

  useEffect(() => {
    if (!sudahMasuk) router.replace(`/masuk?next=/mitra/chat/${id ?? ""}`);
  }, [sudahMasuk, router, id]);

  useEffect(() => {
    if (
      pengguna &&
      pengguna.peran !== "PEMILIK_BENGKEL" &&
      pengguna.peran !== "ADMIN"
    ) {
      router.replace("/");
    }
  }, [pengguna, router]);

  const qDetail = useQuery({
    queryKey: ["chat", "detail", id],
    queryFn: () => ambilDetailChat(token!, id!),
    enabled: Boolean(token && id),
  });

  const qMekanik = useQuery({
    queryKey: ["mekanik", "bengkel", qDetail.data?.bengkelId],
    queryFn: () => ambilMekanikBengkel(token!, qDetail.data!.bengkelId),
    enabled: Boolean(token && qDetail.data?.bengkelId),
  });

  const mutTugaskan = useMutation({
    mutationFn: (mekanikId: string | null) =>
      tugaskanMekanikChat(token!, id!, mekanikId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chat", "detail", id] }),
  });

  const mutStatus = useMutation({
    mutationFn: (status: StatusChat) => ubahStatusChat(token!, id!, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chat", "detail", id] }),
  });

  if (!token || !pengguna || !id) {
    return (
      <main className="container mx-auto px-4 py-8">
        <p className="text-sm text-besi-500">Memuat...</p>
      </main>
    );
  }

  const status = qDetail.data?.status;
  const mekanikAktif = (qMekanik.data ?? []).filter((m) => m.statusAktif);

  return (
    <main className="container mx-auto px-4 py-8">
      <Link
        href="/mitra/chat"
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
      >
        <ArrowLeft className="h-4 w-4" /> Daftar konsultasi
      </Link>

      <UtasChat
        token={token}
        chatId={id}
        penggunaId={pengguna.id}
        panelHeader={
          status === "AKTIF" ? (
            <Tombol
              varian="sekunder"
              ukuran="sm"
              onClick={() => mutStatus.mutate("SELESAI")}
              disabled={mutStatus.isPending}
            >
              Tutup sesi
            </Tombol>
          ) : (
            <Tombol
              varian="sekunder"
              ukuran="sm"
              onClick={() => mutStatus.mutate("AKTIF")}
              disabled={mutStatus.isPending}
            >
              Aktifkan kembali
            </Tombol>
          )
        }
        panelInfo={
          <div className="flex items-center gap-2 pt-3">
            <label className="text-xs uppercase tracking-wide text-besi-500">
              Tugaskan mekanik
            </label>
            <select
              value={qDetail.data?.mekanikId ?? ""}
              onChange={(e) =>
                mutTugaskan.mutate(e.target.value === "" ? null : e.target.value)
              }
              disabled={mutTugaskan.isPending}
              className="rounded-sm border-tegas border-besi-300 bg-krem-50 px-2 py-1 text-sm focus:border-karat-600 focus:outline-none dark:border-besi-600 dark:bg-besi-900"
            >
              <option value="">- Belum ditugaskan -</option>
              {mekanikAktif.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.namaLengkap}
                </option>
              ))}
            </select>
          </div>
        }
      />
    </main>
  );
}
