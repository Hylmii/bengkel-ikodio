import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import { normalisasiNomorHp } from "@repo/utils";

import { PrismaService } from "../prisma/prisma.service";
import type { DtoDaftar, DtoMasuk } from "./dto";

// Service autentikasi: pendaftaran, login, dan penerbitan JWT.
// Password disimpan sebagai hash argon2id, bukan plain text.
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly konfig: ConfigService,
  ) {}

  async daftarkan(dto: DtoDaftar) {
    const emailNormal = dto.email.toLowerCase().trim();
    const sudahAda = await this.prisma.pengguna.findUnique({
      where: { email: emailNormal },
    });
    if (sudahAda) {
      throw new ConflictException("Email sudah terdaftar");
    }

    const hash = await argon2.hash(dto.kataSandi, { type: argon2.argon2id });

    const pengguna = await this.prisma.pengguna.create({
      data: {
        email: emailNormal,
        namaLengkap: dto.namaLengkap,
        kataSandiHash: hash,
        nomorHp: dto.nomorHp ? normalisasiNomorHp(dto.nomorHp) : null,
      },
      select: { id: true, email: true, namaLengkap: true, peran: true },
    });

    return {
      pengguna,
      token: this.terbitkanToken(pengguna.id, pengguna.peran),
    };
  }

  async masuk(dto: DtoMasuk) {
    const pengguna = await this.prisma.pengguna.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (!pengguna) {
      // Pesan disamarkan supaya tidak membocorkan email mana yang terdaftar.
      throw new UnauthorizedException("Email atau kata sandi salah");
    }

    const valid = await argon2.verify(pengguna.kataSandiHash, dto.kataSandi);
    if (!valid) {
      throw new UnauthorizedException("Email atau kata sandi salah");
    }

    if (!pengguna.statusAktif) {
      // Akun di-suspend oleh admin. Sertakan alasan bila ada agar pengguna
      // bisa menghubungi tim dukungan untuk klarifikasi.
      const alasan = pengguna.alasanNonaktif
        ? `Akun Anda dinonaktifkan: ${pengguna.alasanNonaktif}`
        : "Akun Anda dinonaktifkan oleh admin";
      throw new UnauthorizedException(alasan);
    }

    return {
      pengguna: {
        id: pengguna.id,
        email: pengguna.email,
        namaLengkap: pengguna.namaLengkap,
        peran: pengguna.peran,
      },
      token: this.terbitkanToken(pengguna.id, pengguna.peran),
    };
  }

  private terbitkanToken(idPengguna: string, peran: string) {
    return this.jwt.sign(
      { sub: idPengguna, peran },
      {
        expiresIn: this.konfig.get<string>("JWT_TTL") ?? "7d",
      },
    );
  }
}
