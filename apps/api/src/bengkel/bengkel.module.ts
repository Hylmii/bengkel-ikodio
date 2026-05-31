import { Module } from "@nestjs/common";
import { BengkelController } from "./bengkel.controller";
import { BengkelService } from "./bengkel.service";

@Module({
  controllers: [BengkelController],
  providers: [BengkelService],
  exports: [BengkelService],
})
export class BengkelModule {}
