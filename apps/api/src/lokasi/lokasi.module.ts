import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";
import { LokasiController } from "./lokasi.controller";
import { LokasiService } from "./lokasi.service";

@Module({
  imports: [PrismaModule],
  controllers: [LokasiController],
  providers: [LokasiService],
  exports: [LokasiService],
})
export class LokasiModule {}
