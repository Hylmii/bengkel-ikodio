import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";

import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";
import { MekanikService } from "./mekanik.service";
import { DtoBuatMekanik, DtoTugaskanMekanik, DtoUbahMekanik } from "./dto";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

@ApiTags("Mekanik")
@Controller("mekanik")
export class MekanikController {
  constructor(private readonly mekanikService: MekanikService) {}

  // Endpoint publik untuk pelanggan: hanya mekanik aktif + field aman.
  @Get("publik")
  daftarPublik(@Query("bengkelId") bengkelId: string) {
    return this.mekanikService.daftarPublik(bengkelId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Get()
  daftarUntukBengkel(
    @Query("bengkelId") bengkelId: string,
    @PenggunaAktif() pengguna: KontekPengguna,
  ) {
    return this.mekanikService.daftarUntukBengkel(bengkelId, pengguna);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Post()
  buat(@Body() dto: DtoBuatMekanik, @PenggunaAktif() pengguna: KontekPengguna) {
    return this.mekanikService.buat(dto, pengguna);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Patch(":id")
  ubah(
    @Param("id") id: string,
    @Body() dto: DtoUbahMekanik,
    @PenggunaAktif() pengguna: KontekPengguna,
  ) {
    return this.mekanikService.ubah(id, dto, pengguna);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Delete(":id")
  hapus(@Param("id") id: string, @PenggunaAktif() pengguna: KontekPengguna) {
    return this.mekanikService.hapus(id, pengguna);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Get(":id/statistik")
  statistik(
    @Param("id") id: string,
    @PenggunaAktif() pengguna: KontekPengguna,
  ) {
    return this.mekanikService.statistik(id, pengguna);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Patch("booking/:bookingId/tugaskan")
  tugaskan(
    @Param("bookingId") bookingId: string,
    @Body() dto: DtoTugaskanMekanik,
    @PenggunaAktif() pengguna: KontekPengguna,
  ) {
    return this.mekanikService.tugaskanKeBooking(
      bookingId,
      dto.mekanikId ?? null,
      pengguna,
    );
  }
}
