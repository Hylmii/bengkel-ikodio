import { Module } from "@nestjs/common";

import {
  KendaraanController,
  KendaraanCronController,
} from "./kendaraan.controller";
import { KendaraanService } from "./kendaraan.service";

@Module({
  controllers: [KendaraanController, KendaraanCronController],
  providers: [KendaraanService],
  exports: [KendaraanService],
})
export class KendaraanModule {}
