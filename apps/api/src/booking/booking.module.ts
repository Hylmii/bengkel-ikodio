import { Module } from "@nestjs/common";

import { BookingController } from "./booking.controller";
import { BookingService } from "./booking.service";
import { NotifikasiModule } from "../notifikasi/notifikasi.module";

@Module({
  imports: [NotifikasiModule],
  controllers: [BookingController],
  providers: [BookingService],
  exports: [BookingService],
})
export class BookingModule {}
