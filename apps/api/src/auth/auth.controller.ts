import { Body, Controller, Get, HttpCode, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Throttle } from "@nestjs/throttler";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";

import { AuthService } from "./auth.service";
import { DtoDaftar, DtoMasuk } from "./dto";
import { PenggunaAktif } from "./pengguna-aktif.decorator";

@ApiTags("Autentikasi")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Pendaftaran rawan dispam, throttle ketat: 5x per menit per IP.
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("daftar")
  daftar(@Body() dto: DtoDaftar) {
    return this.authService.daftarkan(dto);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(200)
  @Post("masuk")
  masuk(@Body() dto: DtoMasuk) {
    return this.authService.masuk(dto);
  }

  // Dipakai frontend untuk validasi token yang tersimpan di localStorage
  // serta mengambil profil terbaru setelah halaman direfresh.
  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Get("saya")
  saya(@PenggunaAktif() pengguna: unknown) {
    return { pengguna };
  }
}
