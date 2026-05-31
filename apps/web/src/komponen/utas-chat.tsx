"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";

import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import {
  ambilDetailChat,
  ambilPesanChat,
  kirimPesanChat,
  type PesanChatRingkas,
} from "../lib/api";

interface PropsUtas {
  token: string;
  chatId: string;
  penggunaId: string;
  // Tampilan opsional di header (mis. tombol assign mekanik untuk mitra).
  panelHeader?: React.ReactNode;
  // Tampilan opsional di bawah header (mis. info kendaraan, status).
  panelInfo?: React.ReactNode;
  // Nonaktifkan composer (chat selesai/diarsipkan).
  bolehKirim?: boolean;
}

export function UtasChat({
  token,
  chatId,
  penggunaId,
  panelHeader,
  panelInfo,
  bolehKirim = true,
}: PropsUtas) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState("");
  const refScroll = useRef<HTMLDivElement>(null);

  const detail = useQuery({
    queryKey: ["chat", "detail", chatId],
    queryFn: () => ambilDetailChat(token, chatId),
  });

  const pesan = useQuery({
    queryKey: ["chat", "pesan", chatId],
    queryFn: () => ambilPesanChat(token, chatId),
    refetchInterval: 5_000,
  });

  const mutKirim = useMutation({
    mutationFn: (isi: string) => kirimPesanChat(token, chatId, { isi }),
    onSuccess: (pesanBaru: PesanChatRingkas) => {
      setDraft("");
      qc.setQueryData<PesanChatRingkas[]>(
        ["chat", "pesan", chatId],
        (old) => (old ? [...old, pesanBaru] : [pesanBaru]),
      );
      qc.invalidateQueries({ queryKey: ["chat", "detail", chatId] });
    },
  });

  // Auto-scroll ke bawah saat ada pesan baru.
  const jumlahPesan = pesan.data?.length ?? 0;
  useEffect(() => {
    const el = refScroll.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [jumlahPesan]);

  const status = detail.data?.status;
  const nonaktif = !bolehKirim || status !== "AKTIF" || mutKirim.isPending;

  const judul = useMemo(() => {
    if (!detail.data) return "Konsultasi";
    return detail.data.judulSingkat || `Konsultasi - ${detail.data.bengkel.nama}`;
  }, [detail.data]);

  function kirim() {
    const isi = draft.trim();
    if (!isi || nonaktif) return;
    mutKirim.mutate(isi);
  }

  return (
    <Kartu className="flex h-[70vh] flex-col gap-3 p-0">
      <div className="flex items-center justify-between gap-3 border-b-tegas border-besi-200 p-4 dark:border-besi-700">
        <div>
          <p className="font-heading text-lg uppercase tracking-wide">{judul}</p>
          {detail.data && (
            <p className="text-xs text-besi-500">
              {detail.data.bengkel.nama}
              {detail.data.kendaraan
                ? ` - ${detail.data.kendaraan.merk} ${detail.data.kendaraan.model} (${detail.data.kendaraan.platNomor})`
                : ""}
            </p>
          )}
        </div>
        {panelHeader}
      </div>

      {panelInfo && (
        <div className="border-b-tegas border-besi-200 px-4 pb-3 dark:border-besi-700">
          {panelInfo}
        </div>
      )}

      <div
        ref={refScroll}
        className="flex-1 overflow-y-auto px-4 pb-2"
      >
        {pesan.isLoading && (
          <p className="text-sm text-besi-500">Memuat pesan...</p>
        )}
        <ul className="flex flex-col gap-2">
          {pesan.data?.map((p) => {
            const milikSaya = p.pengirimId === penggunaId;
            return (
              <li
                key={p.id}
                className={`flex ${milikSaya ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-sm border-tegas px-3 py-2 text-sm ${
                    milikSaya
                      ? "border-karat-700 bg-karat-100 text-besi-900"
                      : "border-besi-300 bg-krem-50 text-besi-900 dark:border-besi-600 dark:bg-besi-800 dark:text-krem-50"
                  }`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-besi-500">
                    {p.pengirim.namaLengkap}
                  </p>
                  <p className="whitespace-pre-wrap">{p.isi}</p>
                  <p className="mt-1 text-[10px] text-besi-500">
                    {new Date(p.dibuatPada).toLocaleString("id-ID")}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t-tegas border-besi-200 p-3 dark:border-besi-700">
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                kirim();
              }
            }}
            placeholder={
              status === "AKTIF"
                ? "Tulis pesan..."
                : "Sesi sudah ditutup, tidak bisa mengirim pesan."
            }
            rows={2}
            maxLength={2000}
            disabled={nonaktif}
            className="flex-1 resize-none rounded-sm border-tegas border-besi-300 bg-krem-50 p-2 text-sm focus:border-karat-600 focus:outline-none disabled:opacity-60 dark:border-besi-600 dark:bg-besi-900"
          />
          <Tombol
            type="button"
            varian="utama"
            ukuran="md"
            onClick={kirim}
            disabled={nonaktif || draft.trim().length === 0}
          >
            <Send className="h-4 w-4" />
          </Tombol>
        </div>
        {mutKirim.isError && (
          <p className="mt-1 text-xs text-bahaya-600">
            Gagal mengirim pesan. Coba lagi.
          </p>
        )}
      </div>
    </Kartu>
  );
}
