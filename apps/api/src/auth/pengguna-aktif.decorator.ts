import { createParamDecorator, ExecutionContext } from "@nestjs/common";

// Mengambil objek pengguna yang sudah divalidasi JwtStrategy dari request.
// Pakai di controller: @PenggunaAktif() pengguna: { id: string; peran: string }.
export const PenggunaAktif = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest<{ user: unknown }>();
    return req.user;
  },
);
