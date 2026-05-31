import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";

import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";
import { DtoBalasUlasan, DtoBuatUlasan, DtoLaporUlasan } from "./dto";
import { UlasanService } from "./ulasan.service";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

@ApiTags("Ulasan")
@Controller("ulasan")
export class UlasanController {
  constructor(private readonly ulasanService: UlasanService) {}

  @Get("bengkel/:bengkelId")
  daftarBengkel(
    @Param("bengkelId") bengkelId: string,
    @Query("limit") limit?: string,
  ) {
    const n = limit ? Number(limit) : undefined;
    return this.ulasanService.daftarPerBengkel(
      bengkelId,
      Number.isFinite(n) && n! > 0 ? n : undefined,
    );
  }

  @Get("saya")
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  daftarSaya(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.ulasanService.daftarMilikSaya(pengguna.id);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  buat(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Body() dto: DtoBuatUlasan,
  ) {
    return this.ulasanService.buat(pengguna, dto);
  }

  @Delete(":id")
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  hapus(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.ulasanService.hapus(pengguna, id);
  }

  @Post(":id/balasan")
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  balas(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoBalasUlasan,
  ) {
    return this.ulasanService.balas(pengguna, id, dto.isi);
  }

  @Post(":id/lapor")
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  lapor(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoLaporUlasan,
  ) {
    return this.ulasanService.lapor(pengguna, id, dto.alasan);
  }

  @Get("mitra/saya")
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  daftarMitra(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Query("bengkelId") bengkelId?: string,
  ) {
    return this.ulasanService.daftarUntukPemilik(pengguna, bengkelId);
  }
}
