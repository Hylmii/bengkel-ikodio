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
  ubahStatusChat,
  type StatusChat,
} from "../../../../src/lib/api";

export default function HalamanDetailChatMekanik() {
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const qc = useQueryClient();

  useEffect(() => {
    if (!sudahMasuk) router.replace(`/masuk?next=/mekanik/chat/${id ?? ""}`);
  }, [sudahMasuk, router, id]);

  useEffect(() => {
    if (pengguna && pengguna.peran !== "MEKANIK") {
      router.replace("/");
    }
  }, [pengguna, router]);

  const qDetail = useQuery({
    queryKey: ["chat", "detail", id],
    queryFn: () => ambilDetailChat(token!, id!),
    enabled: Boolean(token && id),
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

  return (
    <main className="container mx-auto px-4 py-8">
      <Link
        href="/mekanik/chat"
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
          ) : null
        }
      />
    </main>
  );
}
