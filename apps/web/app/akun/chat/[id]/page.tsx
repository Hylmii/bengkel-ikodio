"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { gunakanSesi } from "../../../../src/konteks/sesi";
import { UtasChat } from "../../../../src/komponen/utas-chat";

export default function HalamanDetailChatPelanggan() {
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  useEffect(() => {
    if (!sudahMasuk) router.replace(`/masuk?next=/akun/chat/${id ?? ""}`);
  }, [sudahMasuk, router, id]);

  if (!token || !pengguna || !id) {
    return (
      <main className="container mx-auto px-4 py-8">
        <p className="text-sm text-besi-500">Memuat...</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <Link
        href="/akun/chat"
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
      >
        <ArrowLeft className="h-4 w-4" /> Daftar konsultasi
      </Link>

      <UtasChat token={token} chatId={id} penggunaId={pengguna.id} />
    </main>
  );
}
