import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";
import { UlasanController } from "./ulasan.controller";
import { UlasanService } from "./ulasan.service";
import { NotifikasiModule } from "../notifikasi/notifikasi.module";

@Module({
  imports: [PrismaModule, NotifikasiModule],
  controllers: [UlasanController],
  providers: [UlasanService],
  exports: [UlasanService],
})
export class UlasanModule {}
