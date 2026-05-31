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
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";

import { PenggunaAktif } from "../auth/pengguna-aktif.decorator";
import { ChatService } from "./chat.service";
import {
  DtoBuatChat,
  DtoKirimPesan,
  DtoTugaskanMekanikChat,
  DtoUbahStatusChat,
} from "./dto";

interface KontekPengguna {
  id: string;
  peran: "PELANGGAN" | "PEMILIK_BENGKEL" | "MEKANIK" | "ADMIN";
}

@ApiTags("Chat")
@ApiBearerAuth()
@UseGuards(AuthGuard("jwt"))
@Controller("chat")
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  buat(@Body() dto: DtoBuatChat, @PenggunaAktif() pengguna: KontekPengguna) {
    return this.chatService.buat(dto, pengguna);
  }

  @Get("saya")
  daftarSaya(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.chatService.daftarMilikPelanggan(pengguna);
  }

  @Get("bengkel")
  daftarBengkel(
    @Query("bengkelId") bengkelId: string,
    @PenggunaAktif() pengguna: KontekPengguna,
  ) {
    return this.chatService.daftarUntukBengkel(bengkelId, pengguna);
  }

  @Get("mekanik")
  daftarMekanik(@PenggunaAktif() pengguna: KontekPengguna) {
    return this.chatService.daftarUntukMekanik(pengguna);
  }

  @Get(":id")
  detail(@Param("id") id: string, @PenggunaAktif() pengguna: KontekPengguna) {
    return this.chatService.detail(id, pengguna);
  }

  @Get(":id/pesan")
  daftarPesan(
    @Param("id") id: string,
    @Query("sejak") sejak: string | undefined,
    @PenggunaAktif() pengguna: KontekPengguna,
  ) {
    const sejakDate = sejak ? new Date(sejak) : undefined;
    return this.chatService.daftarPesan(
      id,
      pengguna,
      sejakDate && !Number.isNaN(sejakDate.getTime()) ? sejakDate : undefined,
    );
  }

  @Post(":id/pesan")
  kirimPesan(
    @Param("id") id: string,
    @Body() dto: DtoKirimPesan,
    @PenggunaAktif() pengguna: KontekPengguna,
  ) {
    return this.chatService.kirimPesan(id, dto, pengguna);
  }

  @Patch(":id/tugaskan")
  tugaskanMekanik(
    @Param("id") id: string,
    @Body() dto: DtoTugaskanMekanikChat,
    @PenggunaAktif() pengguna: KontekPengguna,
  ) {
    return this.chatService.tugaskanMekanik(id, dto, pengguna);
  }

  @Patch(":id/status")
  ubahStatus(
    @Param("id") id: string,
    @Body() dto: DtoUbahStatusChat,
    @PenggunaAktif() pengguna: KontekPengguna,
  ) {
    return this.chatService.ubahStatus(id, dto, pengguna);
  }
}
