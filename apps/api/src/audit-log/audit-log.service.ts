import { Injectable } from "@nestjs/common";
import type { AksiAudit, Prisma } from "@repo/database";

import { PrismaService } from "../prisma/prisma.service";

interface InputCatat {
  aktorId?: string | null;
  aksi: AksiAudit;
  entitas: string;
  entitasId?: string | null;
  ringkasan: string;
  payloadLama?: Prisma.InputJsonValue;
  payloadBaru?: Prisma.InputJsonValue;
  alamatIp?: string | null;
  agenPengguna?: string | null;
}

interface ParamDaftar {
  q?: string;
  aksi?: AksiAudit;
  entitas?: string;
  halaman?: number;
  perHalaman?: number;
}

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  async catat(input: InputCatat) {
    try {
      return await this.prisma.auditLog.create({
        data: {
          aktorId: input.aktorId ?? null,
          aksi: input.aksi,
          entitas: input.entitas,
          entitasId: input.entitasId ?? null,
          ringkasan: input.ringkasan,
          payloadLama: input.payloadLama,
          payloadBaru: input.payloadBaru,
          alamatIp: input.alamatIp ?? null,
          agenPengguna: input.agenPengguna ?? null,
        },
      });
    } catch {
      // Audit tidak boleh menghentikan aksi utama; gagal dicatat dilewati saja.
      return null;
    }
  }

  async daftar(params: ParamDaftar) {
    const halaman = params.halaman && params.halaman > 0 ? params.halaman : 1;
    const perHalaman =
      params.perHalaman && params.perHalaman > 0 ? params.perHalaman : 25;

    const where: Prisma.AuditLogWhereInput = {};
    if (params.aksi) where.aksi = params.aksi;
    if (params.entitas) where.entitas = params.entitas;
    if (params.q?.trim()) {
      const q = params.q.trim();
      where.OR = [
        { ringkasan: { contains: q, mode: "insensitive" } },
        { entitasId: { contains: q, mode: "insensitive" } },
      ];
    }

    const [total, data] = await this.prisma.$transaction([
      this.prisma.auditLog.count({ where }),
      this.prisma.auditLog.findMany({
        where,
        orderBy: { dibuatPada: "desc" },
        skip: (halaman - 1) * perHalaman,
        take: perHalaman,
        include: {
          aktor: {
            select: { id: true, namaLengkap: true, email: true, peran: true },
          },
        },
      }),
    ]);

    return {
      data,
      halaman,
      perHalaman,
      total,
      totalHalaman: Math.max(1, Math.ceil(total / perHalaman)),
    };
  }
}
