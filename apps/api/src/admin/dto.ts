import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { Type } from "class-transformer";
import { PeranPengguna } from "@repo/database";

export class DtoDaftarPengguna {
  @IsOptional()
  @IsEnum(PeranPengguna)
  peran?: PeranPengguna;

  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  halaman?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  perHalaman?: number;
}

export class DtoUbahPeran {
  @IsEnum(PeranPengguna)
  peran!: PeranPengguna;
}

export class DtoDaftarUlasanAdmin {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  ratingMaks?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  halaman?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  perHalaman?: number;
}

export class DtoUbahStatusAktif {
  @IsBoolean()
  aktif!: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  alasan?: string;
}

export class DtoKategoriPart {
  @IsString()
  @MaxLength(80)
  nama!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  ikon?: string;

  @IsOptional()
  @IsString()
  parentId?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  urutan?: number;
}

export class DtoUbahKategoriPart {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  nama?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  ikon?: string | null;

  @IsOptional()
  @IsString()
  parentId?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  urutan?: number;
}

export class DtoDaftarLaporanUlasan {
  @IsOptional()
  @IsEnum(["MENUNGGU", "DITINJAU", "DITOLAK", "DITINDAK"])
  status?: "MENUNGGU" | "DITINJAU" | "DITOLAK" | "DITINDAK";

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  halaman?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  perHalaman?: number;
}

export class DtoTindakLaporan {
  @IsEnum(["TOLAK", "HAPUS_ULASAN"])
  tindakan!: "TOLAK" | "HAPUS_ULASAN";

  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string;
}

export class DtoRefund {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string;
}
