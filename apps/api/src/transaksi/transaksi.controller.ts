import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";

import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";
import { TransaksiService } from "./transaksi.service";
import {
  DtoBuatInvoice,
  DtoUbahMetode,
  DtoWebhookGateway,
} from "./dto";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

@ApiTags("Transaksi")
@Controller("transaksi")
export class TransaksiController {
  constructor(private readonly transaksiService: TransaksiService) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Post("invoice")
  buatInvoice(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Body() dto: DtoBuatInvoice,
  ) {
    return this.transaksiService.buatInvoice(pengguna, dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Get("saya")
  daftarSaya(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.transaksiService.daftarMilikSaya(pengguna.id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Get("bengkel")
  daftarUntukBengkel(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Query("bengkelId") bengkelId: string,
  ) {
    return this.transaksiService.daftarUntukBengkel(pengguna, bengkelId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Get("statistik")
  statistik(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Query("bengkelId") bengkelId: string,
    @Query("rentang") rentang: "mingguan" | "bulanan" = "mingguan",
  ) {
    const r = rentang === "bulanan" ? "bulanan" : "mingguan";
    return this.transaksiService.statistikBengkel(pengguna, bengkelId, r);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Get(":id")
  detail(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.transaksiService.detail(pengguna, id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Patch(":id/metode")
  ubahMetode(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoUbahMetode,
  ) {
    return this.transaksiService.ubahMetode(pengguna, id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Post(":id/konfirmasi-tunai")
  konfirmasiTunai(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.transaksiService.konfirmasiTunai(pengguna, id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard("jwt"))
  @Post(":id/batal")
  batalkan(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    return this.transaksiService.batalkan(pengguna, id);
  }

  // Webhook gateway tidak menggunakan AuthGuard JWT melainkan token
  // statis di header X-Gateway-Token. Cocok untuk integrasi mock
  // Midtrans/Xendit di tahap MVP.
  @Post("webhook/gateway")
  webhook(
    @Headers("x-gateway-token") token: string | undefined,
    @Body() dto: DtoWebhookGateway,
  ) {
    return this.transaksiService.webhookGateway(token, dto);
  }
}
