"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Kartu } from "@repo/ui/card";
import { Tombol } from "@repo/ui/button";

import { gunakanSesi } from "../../../src/konteks/sesi";
import {
  ambilKategoriPartAdmin,
  buatKategoriPart,
  hapusKategoriPart,
  ubahKategoriPart,
  GalatApi,
  type BuatKategoriPartDTO,
  type KategoriPartAdmin,
} from "../../../src/lib/api";

interface FormState extends BuatKategoriPartDTO {
  id?: string;
}

const FORM_KOSONG: FormState = {
  nama: "",
  slug: "",
  ikon: "",
  parentId: "",
  urutan: 0,
};

export default function HalamanAdminKategoriPart() {
  const router = useRouter();
  const { token, pengguna, sudahMasuk } = gunakanSesi();
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>(FORM_KOSONG);
  const [galatForm, setGalatForm] = useState<string | null>(null);

  useEffect(() => {
    if (!sudahMasuk) {
      router.replace("/masuk?tujuan=/admin/kategori-part");
      return;
    }
    if (pengguna && pengguna.peran !== "ADMIN") router.replace("/akun");
  }, [sudahMasuk, pengguna, router]);

  const kueri = useQuery({
    queryKey: ["admin", "kategori-part"],
    queryFn: () => ambilKategoriPartAdmin(token!),
    enabled: Boolean(token && pengguna?.peran === "ADMIN"),
  });

  const opsiInduk = useMemo<KategoriPartAdmin[]>(
    () => (kueri.data ?? []).filter((k) => !k.parentId),
    [kueri.data],
  );

  const mutSimpan = useMutation({
    mutationFn: (data: FormState) => {
      const payload: BuatKategoriPartDTO = {
        nama: data.nama.trim(),
        slug: data.slug?.trim() || undefined,
        ikon: data.ikon?.trim() || undefined,
        parentId: data.parentId || null,
        urutan: Number(data.urutan ?? 0),
      };
      return data.id
        ? ubahKategoriPart(token!, data.id, payload)
        : buatKategoriPart(token!, payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "kategori-part"] });
      setForm(FORM_KOSONG);
      setGalatForm(null);
    },
    onError: (e) => {
      setGalatForm(e instanceof GalatApi ? e.message : "Gagal menyimpan.");
    },
  });

  const mutHapus = useMutation({
    mutationFn: (id: string) => hapusKategoriPart(token!, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "kategori-part"] }),
  });

  if (!token || pengguna?.peran !== "ADMIN") {
    return (
      <div className="container mx-auto px-4 py-12 text-sm text-besi-600">
        Memeriksa akses...
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl uppercase tracking-tight">
            Kategori Sparepart
          </h1>
          <p className="text-sm text-besi-600 dark:text-besi-400">
            Kelola master data kategori sparepart beserta hierarkinya.
          </p>
        </div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-wide hover:text-karat-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Panel Admin
        </Link>
      </div>

      <Kartu className="space-y-3 p-4">
        <h2 className="font-heading text-lg uppercase tracking-tight">
          {form.id ? "Ubah kategori" : "Tambah kategori"}
        </h2>
        <form
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.nama.trim()) {
              setGalatForm("Nama wajib diisi.");
              return;
            }
            mutSimpan.mutate(form);
          }}
        >
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-600">
              Nama
            </label>
            <input
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              required
              className="w-full rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 text-sm outline-none dark:bg-besi-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-600">
              Slug (opsional)
            </label>
            <input
              value={form.slug ?? ""}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="dihasilkan dari nama bila kosong"
              className="w-full rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 text-sm outline-none dark:bg-besi-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-600">
              Ikon (URL atau nama)
            </label>
            <input
              value={form.ikon ?? ""}
              onChange={(e) => setForm({ ...form, ikon: e.target.value })}
              className="w-full rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 text-sm outline-none dark:bg-besi-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-600">
              Kategori induk
            </label>
            <select
              value={form.parentId ?? ""}
              onChange={(e) => setForm({ ...form, parentId: e.target.value })}
              className="w-full rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 text-sm outline-none dark:bg-besi-900"
            >
              <option value="">— tanpa induk —</option>
              {opsiInduk
                .filter((k) => k.id !== form.id)
                .map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-besi-600">
              Urutan tampil
            </label>
            <input
              type="number"
              value={form.urutan ?? 0}
              onChange={(e) => setForm({ ...form, urutan: Number(e.target.value) })}
              className="w-full rounded-sm border-tegas border-besi-900 bg-krem-50 px-3 py-2 text-sm outline-none dark:bg-besi-900"
            />
          </div>
          {galatForm && (
            <p className="md:col-span-2 rounded border-tegas border-pertalite bg-pertalite/10 px-3 py-2 text-sm text-pertalite">
              {galatForm}
            </p>
          )}
          <div className="md:col-span-2 flex gap-2">
            <Tombol type="submit" varian="utama" ukuran="sm" disabled={mutSimpan.isPending}>
              <Plus className="mr-1 h-4 w-4" />
              {form.id ? "Simpan perubahan" : "Tambah kategori"}
            </Tombol>
            {form.id && (
              <Tombol
                type="button"
                varian="garis"
                ukuran="sm"
                onClick={() => setForm(FORM_KOSONG)}
              >
                Batal
              </Tombol>
            )}
          </div>
        </form>
      </Kartu>

      {kueri.isLoading && <p className="text-sm text-besi-600">Memuat...</p>}
      {kueri.data && (
        <Kartu className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-krem-100 text-xs uppercase tracking-wide text-besi-700 dark:bg-besi-900 dark:text-besi-300">
              <tr>
                <th className="px-3 py-2 text-left">Nama</th>
                <th className="px-3 py-2 text-left">Slug</th>
                <th className="px-3 py-2 text-left">Induk</th>
                <th className="px-3 py-2 text-right">Urutan</th>
                <th className="px-3 py-2 text-right">Sparepart</th>
                <th className="px-3 py-2 text-right">Sub</th>
                <th className="px-3 py-2 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {kueri.data.map((k) => (
                <tr key={k.id} className="border-t border-besi-200 dark:border-besi-800">
                  <td className="px-3 py-2 font-semibold">{k.nama}</td>
                  <td className="px-3 py-2 text-besi-600">{k.slug}</td>
                  <td className="px-3 py-2 text-besi-600">{k.parent?.nama ?? "-"}</td>
                  <td className="px-3 py-2 text-right">{k.urutan}</td>
                  <td className="px-3 py-2 text-right">{k._count.sparepart}</td>
                  <td className="px-3 py-2 text-right">{k._count.anak}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <Tombol
                        varian="garis"
                        ukuran="sm"
                        onClick={() =>
                          setForm({
                            id: k.id,
                            nama: k.nama,
                            slug: k.slug,
                            ikon: k.ikon ?? "",
                            parentId: k.parentId ?? "",
                            urutan: k.urutan,
                          })
                        }
                      >
                        Ubah
                      </Tombol>
                      <Tombol
                        varian="garis"
                        ukuran="sm"
                        disabled={k._count.sparepart > 0 || k._count.anak > 0}
                        onClick={() => {
                          if (globalThis.confirm(`Hapus kategori ${k.nama}?`)) {
                            mutHapus.mutate(k.id);
                          }
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Tombol>
                    </div>
                  </td>
                </tr>
              ))}
              {kueri.data.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-besi-600">
                    Belum ada kategori.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Kartu>
      )}
    </div>
  );
}
