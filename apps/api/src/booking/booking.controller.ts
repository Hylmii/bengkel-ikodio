import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";

import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";
import { BookingService } from "./booking.service";
import { DtoBuatBooking, DtoUbahJadwalBooking, DtoUbahStatusBooking } from "./dto";

interface KontekPengguna {
  id: string;
  peran:
    | "PELANGGAN"
    | "PEMILIK_BENGKEL"
    | "MEKANIK"
    | "ADMIN";
}

@ApiTags("Booking")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("booking")
export class BookingController {
  constructor(private readonly service: BookingService) {}

  @Post()
  @ApiOperation({ summary: "Buat booking servis baru" })
  buat(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Body() dto: DtoBuatBooking,
  ) {
    return this.service.buat(pengguna, dto);
  }

  @Get("saya")
  @ApiOperation({ summary: "Daftar booking milik pengguna yang sedang login" })
  daftarSaya(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.service.daftarMilikSaya(pengguna);
  }

  @Get("bengkel")
  @ApiOperation({ summary: "Daftar booking untuk bengkel (mitra / admin)" })
  @ApiQuery({ name: "bengkelId", required: true })
  daftarBengkel(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Query("bengkelId") bengkelId: string,
  ) {
    return this.service.daftarUntukBengkel(pengguna, bengkelId);
  }

  @Get("mekanik")
  @ApiOperation({
    summary: "Daftar booking yang ditugaskan ke akun mekanik yang login",
  })
  daftarMekanik(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.service.daftarUntukMekanik(pengguna);
  }

  @Get(":id")
  @ApiOperation({ summary: "Detail satu booking" })
  detail(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.service.detail(pengguna, id);
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Ubah status booking" })
  ubahStatus(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoUbahStatusBooking,
  ) {
    return this.service.ubahStatus(pengguna, id, dto);
  }

  @Patch(":id/jadwal")
  @ApiOperation({ summary: "Ubah jadwal booking (reschedule)" })
  ubahJadwal(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoUbahJadwalBooking,
  ) {
    return this.service.ubahJadwal(pengguna, id, dto);
  }
}
