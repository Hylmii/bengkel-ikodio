import {
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";

import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";
import { DtoKueriNotifikasi } from "./dto";
import { NotifikasiService } from "./notifikasi.service";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

@ApiTags("Notifikasi")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("notifikasi")
export class NotifikasiController {
  constructor(private readonly notifikasiService: NotifikasiService) {}

  @Get()
  daftar(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Query() q: DtoKueriNotifikasi,
  ) {
    const limit = q.limit ? Number(q.limit) : undefined;
    return this.notifikasiService.daftarMilikSaya(pengguna.id, {
      jenis: q.jenis,
      belumDibaca: q.belumDibaca === "true",
      limit: Number.isFinite(limit) ? limit : undefined,
    });
  }

  @Get("jumlah-belum-dibaca")
  jumlahBelumDibaca(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.notifikasiService.jumlahBelumDibaca(pengguna.id);
  }

  @Patch(":id/baca")
  tandaiBaca(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.notifikasiService.tandaiBaca(pengguna.id, id);
  }

  @Patch("baca-semua")
  tandaiBacaSemua(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.notifikasiService.tandaiBacaSemua(pengguna.id);
  }

  @Delete(":id")
  hapus(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.notifikasiService.hapus(pengguna.id, id);
  }
}
