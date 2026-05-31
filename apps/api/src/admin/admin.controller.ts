import {
  Body,
  Controller,
  Delete,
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

import { AdminService } from "./admin.service";
import {
  DtoDaftarLaporanUlasan,
  DtoDaftarPengguna,
  DtoDaftarUlasanAdmin,
  DtoKategoriPart,
  DtoRefund,
  DtoTindakLaporan,
  DtoUbahKategoriPart,
  DtoUbahPeran,
  DtoUbahStatusAktif,
} from "./dto";
import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

@ApiTags("Admin")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("ringkasan")
  ringkasan(@PenggunaAktif() pengguna: KontekPengguna) {
    pastikanAdmin(pengguna);
    return this.adminService.ringkasan();
  }

  @Get("pengguna")
  daftarPengguna(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Query() dto: DtoDaftarPengguna,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.daftarPengguna({
      peran: dto.peran,
      q: dto.q,
      halaman: dto.halaman,
      perHalaman: dto.perHalaman,
    });
  }

  @Patch("pengguna/:id/peran")
  ubahPeran(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoUbahPeran,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.ubahPeran(pengguna.id, id, dto.peran);
  }

  @Get("ulasan")
  daftarUlasan(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Query() dto: DtoDaftarUlasanAdmin,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.daftarUlasan({
      q: dto.q,
      ratingMaks: dto.ratingMaks,
      halaman: dto.halaman,
      perHalaman: dto.perHalaman,
    });
  }

  @Delete("ulasan/:id")
  hapusUlasan(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.hapusUlasan(pengguna.id, id);
  }

  @Patch("pengguna/:id/status")
  ubahStatusAktif(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoUbahStatusAktif,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.ubahStatusAktif(
      pengguna.id,
      id,
      dto.aktif,
      dto.alasan,
    );
  }

  // ---------- Kategori Sparepart ----------

  @Get("kategori-part")
  daftarKategori(@PenggunaAktif() pengguna: KontekPengguna) {
    pastikanAdmin(pengguna);
    return this.adminService.daftarKategori();
  }

  @Post("kategori-part")
  buatKategori(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Body() dto: DtoKategoriPart,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.buatKategori(dto);
  }

  @Patch("kategori-part/:id")
  ubahKategori(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoUbahKategoriPart,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.ubahKategori(id, dto);
  }

  @Delete("kategori-part/:id")
  hapusKategori(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.hapusKategori(id);
  }

  // ---------- Laporan Ulasan ----------

  @Get("laporan-ulasan")
  daftarLaporan(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Query() dto: DtoDaftarLaporanUlasan,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.daftarLaporanUlasan({
      status: dto.status,
      halaman: dto.halaman,
      perHalaman: dto.perHalaman,
    });
  }

  @Post("laporan-ulasan/:id/tindak")
  tindakLaporan(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoTindakLaporan,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.tindakLaporanUlasan(
      pengguna.id,
      id,
      dto.tindakan,
      dto.catatan,
    );
  }

  // ---------- Refund Transaksi ----------

  @Post("transaksi/:id/refund")
  refundTransaksi(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Param("id") id: string,
    @Body() dto: DtoRefund,
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.refundTransaksi(pengguna.id, id, dto.catatan);
  }

  // ---------- Audit Log ----------

  @Get("audit-log")
  daftarAuditLog(
    @PenggunaAktif() pengguna: KontekPengguna,
    @Query()
    query: {
      q?: string;
      aksi?: string;
      entitas?: string;
      halaman?: number;
      perHalaman?: number;
    },
  ) {
    pastikanAdmin(pengguna);
    return this.adminService.daftarAuditLog({
      q: query.q,
      aksi: query.aksi as never,
      entitas: query.entitas,
      halaman: query.halaman ? Number(query.halaman) : undefined,
      perHalaman: query.perHalaman ? Number(query.perHalaman) : undefined,
    });
  }
}

function pastikanAdmin(pengguna: KontekPengguna) {
  if (pengguna.peran !== "ADMIN") {
    throw new ForbiddenException("Akses ditolak");
  }
}
