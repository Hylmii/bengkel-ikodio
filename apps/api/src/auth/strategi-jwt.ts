import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ConfigService } from "@nestjs/config";
import { ExtractJwt, Strategy } from "passport-jwt";

import { PrismaService } from "../prisma/prisma.service";

interface MuatanToken {
  sub: string;
  peran: string;
}

@Injectable()
export class StrategiJwt extends PassportStrategy(Strategy, "jwt") {
  constructor(konfig: ConfigService, private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: konfig.get<string>("JWT_SECRET") ?? "rahasia-jangan-dipakai-di-prod",
    });
  }

  async validate(muatan: MuatanToken) {
    const pengguna = await this.prisma.pengguna.findUnique({
      where: { id: muatan.sub },
      select: { id: true, email: true, peran: true, namaLengkap: true },
    });
    // Return value akan diset ke request.user oleh Passport.
    return pengguna;
  }
}
