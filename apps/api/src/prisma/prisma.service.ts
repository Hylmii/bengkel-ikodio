import { Injectable, OnModuleDestroy, OnModuleInit, Logger } from "@nestjs/common";
import { PrismaClient } from "@repo/database";

// Service pembungkus PrismaClient agar bisa di-inject ke seluruh module.
// Lifecycle hook NestJS dipakai untuk connect/disconnect rapi saat shutdown.
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    await this.$connect();
    this.logger.log("Koneksi database terbuka");
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log("Koneksi database ditutup");
  }
}
