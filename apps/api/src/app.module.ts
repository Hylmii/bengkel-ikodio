import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";

import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { BengkelModule } from "./bengkel/bengkel.module";
import { SparepartModule } from "./sparepart/sparepart.module";
import { BookingModule } from "./booking/booking.module";
import { KendaraanModule } from "./kendaraan/kendaraan.module";
import { UlasanModule } from "./ulasan/ulasan.module";
import { NotifikasiModule } from "./notifikasi/notifikasi.module";
import { TransaksiModule } from "./transaksi/transaksi.module";
import { MekanikModule } from "./mekanik/mekanik.module";
import { ChatModule } from "./chat/chat.module";
import { AdminModule } from "./admin/admin.module";
import { LokasiModule } from "./lokasi/lokasi.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env.local", ".env"],
    }),
    // Rate limit default: 60 request per menit per IP.
    // Endpoint sensitif (login, OTP) bisa override dengan @Throttle().
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 60,
      },
    ]),
    PrismaModule,
    AuthModule,
    BengkelModule,
    SparepartModule,
    BookingModule,
    KendaraanModule,
    UlasanModule,
    NotifikasiModule,
    TransaksiModule,
    MekanikModule,
    ChatModule,
    AdminModule,
    LokasiModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
