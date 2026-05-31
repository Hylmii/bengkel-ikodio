import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { ConfigModule, ConfigService } from "@nestjs/config";

import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { StrategiJwt } from "./strategi-jwt";

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (konfig: ConfigService) => ({
        secret: konfig.get<string>("JWT_SECRET") ?? "rahasia-jangan-dipakai-di-prod",
        signOptions: { expiresIn: konfig.get<string>("JWT_TTL") ?? "7d" },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, StrategiJwt],
  exports: [AuthService],
})
export class AuthModule {}
