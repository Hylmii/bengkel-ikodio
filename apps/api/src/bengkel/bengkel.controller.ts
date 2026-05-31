import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { IsEnum } from "class-validator";
import { StatusBengkel } from "@repo/database";

import { BengkelService } from "./bengkel.service";
import { DtoCariBengkelTerdekat, DtoDaftarBengkel } from "./dto";
import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

class DtoUbahStatusBengkel {
  @IsEnum(StatusBengkel)
  status!: StatusBengkel;
}

@ApiTags("Bengkel")
@Controller("bengkel")
export class BengkelController {
  constructor(private readonly bengkelService: BengkelService) {}

  // GET /api/v1/bengkel/terdekat?lat=..&lng=..&radiusKm=5
  @Get("terdekat")
  cariTerdekat(@Query() dto: DtoCariBengkelTerdekat) {
    return this.bengkelService.cariTerdekat({
      lat: dto.lat,
      lng: dto.lng,
      radiusKm: dto.radiusKm,
      kataKunci: dto.q,
      limit: dto.limit,
    });
  }

  @Get("saya")
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  daftarMilikSaya(@PenggunaAktif() pengguna: KontekPengguna) {
    if (pengguna.peran !== "PEMILIK_BENGKEL" && pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Hanya pemilik bengkel yang dapat mengakses");
    }
    return this.bengkelService.daftarMilikSaya(pengguna.id);
  }

  // POST /api/v1/bengkel - pendaftaran bengkel oleh pemilik.
  // Akun PELANGGAN juga boleh mendaftar (akan berperan ganda); peran pengguna
  // sebaiknya di-upgrade ke PEMILIK_BENGKEL oleh ADMIN saat verifikasi.
  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  daftarkan(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Body() dto: DtoDaftarBengkel,
  ) {
    return this.bengkelService.daftarkan(pengguna.id, dto);
  }

  @Get("admin/menunggu")
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  daftarMenunggu(@PenggunaAktif() pengguna: KontekPengguna) {
    if (pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Akses ditolak");
    }
    return this.bengkelService.daftarMenungguVerifikasi();
  }

  @Patch("admin/:id/status")
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  ubahStatus(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoUbahStatusBengkel,
  ) {
    if (pengguna.peran !== "ADMIN") {
      throw new ForbiddenException("Akses ditolak");
    }
    return this.bengkelService.ubahStatusOlehAdmin(id, dto.status);
  }

  @Get(":id")
  detail(@Param("id") id: string) {
    return this.bengkelService.lihatDetail(id);
  }
}
