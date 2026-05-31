import { Module } from "@nestjs/common";

import { NotifikasiModule } from "../notifikasi/notifikasi.module";
import { TransaksiController } from "./transaksi.controller";
import { TransaksiService } from "./transaksi.service";

@Module({
  imports: [NotifikasiModule],
  controllers: [TransaksiController],
  providers: [TransaksiService],
  exports: [TransaksiService],
})
export class TransaksiModule {}
