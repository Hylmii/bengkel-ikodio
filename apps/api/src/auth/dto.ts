import { IsEmail, IsString, MinLength, IsOptional, Matches } from "class-validator";

export class DtoDaftar {
  @IsEmail({}, { message: "Format email tidak valid" })
  email!: string;

  @IsString()
  @MinLength(3, { message: "Nama lengkap minimal 3 karakter" })
  namaLengkap!: string;

  @IsString()
  @MinLength(8, { message: "Kata sandi minimal 8 karakter" })
  kataSandi!: string;

  // Nomor HP opsional, format Indonesia: 08xxx atau +62xxx.
  @IsOptional()
  @Matches(/^(\+62|62|0)8[1-9][0-9]{6,11}$/, {
    message: "Format nomor HP tidak valid",
  })
  nomorHp?: string;
}

export class DtoMasuk {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  kataSandi!: string;
}
