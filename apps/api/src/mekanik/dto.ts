import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { SpesialisasiBengkel } from "@prisma/client";

export class DtoBuatMekanik {
  @IsString()
  bengkelId!: string;

  @IsString()
  @MaxLength(100)
  namaLengkap!: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  nomorTelepon?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  foto?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @IsEnum(SpesialisasiBengkel, { each: true })
  spesialisasi?: SpesialisasiBengkel[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  sertifikat?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(60)
  pengalamanTahun?: number;

  @IsOptional()
  @IsString()
  penggunaId?: string;
}

export class DtoUbahMekanik {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  namaLengkap?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  nomorTelepon?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  foto?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @IsEnum(SpesialisasiBengkel, { each: true })
  spesialisasi?: SpesialisasiBengkel[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  sertifikat?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(60)
  pengalamanTahun?: number;

  @IsOptional()
  @IsBoolean()
  statusAktif?: boolean;
}

export class DtoTugaskanMekanik {
  @IsOptional()
  @IsString()
  mekanikId?: string | null;
}
