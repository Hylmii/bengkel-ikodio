import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";
import { NotifikasiModule } from "../notifikasi/notifikasi.module";
import { ChatController } from "./chat.controller";
import { ChatService } from "./chat.service";

@Module({
  imports: [PrismaModule, NotifikasiModule],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
