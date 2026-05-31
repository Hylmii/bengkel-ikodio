import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";
import { NotifikasiModule } from "../notifikasi/notifikasi.module";
import { MekanikController } from "./mekanik.controller";
import { MekanikService } from "./mekanik.service";

@Module({
  imports: [PrismaModule, NotifikasiModule],
  controllers: [MekanikController],
  providers: [MekanikService],
  exports: [MekanikService],
})
export class MekanikModule {}
