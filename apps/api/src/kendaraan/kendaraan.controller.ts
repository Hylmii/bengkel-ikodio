import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";
import { KendaraanService } from "./kendaraan.service";
import { DtoBuatKendaraan, DtoUbahServisBerkala } from "./dto";

interface KontekPengguna {
  id: string;
}

@ApiTags("Kendaraan")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("kendaraan")
export class KendaraanController {
  constructor(private readonly service: KendaraanService) {}

  @Get("saya")
  @ApiOperation({ summary: "Daftar kendaraan milik pengguna" })
  daftarSaya(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.service.daftar(pengguna.id);
  }

  @Post()
  @ApiOperation({ summary: "Tambah kendaraan baru" })
  buat(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Body() dto: DtoBuatKendaraan,
  ) {
    return this.service.buat(pengguna.id, dto);
  }

  @Patch(":id/servis-berkala")
  @ApiOperation({ summary: "Perbarui data servis berkala kendaraan" })
  ubahServisBerkala(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoUbahServisBerkala,
  ) {
    return this.service.ubahServisBerkala(pengguna.id, id, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Hapus kendaraan" })
  hapus(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.service.hapus(pengguna.id, id);
  }
}

@ApiTags("Kendaraan")
@Controller("kendaraan/cron")
export class KendaraanCronController {
  constructor(private readonly service: KendaraanService) {}

  // Endpoint terpisah tanpa AuthGuard JWT karena dipanggil oleh scheduler
  // eksternal. Otorisasi memakai shared secret di header X-Cron-Secret.
  @Post("pengingat-servis")
  @ApiOperation({ summary: "Kirim notifikasi pengingat servis berkala" })
  cronPengingat(@Headers("x-cron-secret") secret?: string) {
    const target = process.env.CRON_SECRET;
    if (!target || secret !== target) {
      throw new ForbiddenException("Secret tidak valid.");
    }
    return this.service.cronPengingatServis();
  }
}
