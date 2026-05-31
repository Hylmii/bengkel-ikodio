import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";
import { DtoBuatLokasi, DtoUbahLokasi } from "./dto";
import { LokasiService } from "./lokasi.service";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

@ApiTags("Alamat")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("alamat")
export class LokasiController {
  constructor(private readonly service: LokasiService) {}

  @Get("saya")
  @ApiOperation({ summary: "Daftar alamat milik pengguna login" })
  daftarSaya(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.service.daftarMilikSaya(pengguna);
  }

  @Get(":id")
  @ApiOperation({ summary: "Detail satu alamat" })
  detail(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.service.detail(pengguna, id);
  }

  @Post()
  @ApiOperation({ summary: "Tambah alamat baru" })
  buat(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Body() dto: DtoBuatLokasi,
  ) {
    return this.service.buat(pengguna, dto);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Ubah alamat" })
  ubah(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoUbahLokasi,
  ) {
    return this.service.ubah(pengguna, id, dto);
  }

  @Patch(":id/utama")
  @ApiOperation({ summary: "Jadikan alamat ini sebagai alamat utama" })
  jadikanUtama(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.service.jadikanUtama(pengguna, id);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Hapus alamat" })
  hapus(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.service.hapus(pengguna, id);
  }
}
