import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { JenisKendaraan } from "@prisma/client";

const TAHUN_SEKARANG = new Date().getFullYear();

export class DtoBuatKendaraan {
  @ApiProperty({ enum: JenisKendaraan })
  @IsEnum(JenisKendaraan)
  jenis!: JenisKendaraan;

  @ApiProperty({ example: "Toyota" })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  merk!: string;

  @ApiProperty({ example: "Avanza Veloz" })
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  model!: string;

  @ApiProperty({ example: 2021 })
  @IsInt()
  @Min(1980)
  @Max(TAHUN_SEKARANG + 1)
  tahun!: number;

  @ApiProperty({ example: "B 1234 ABC" })
  @IsString()
  @Matches(/^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{0,3}$/i, {
    message: "Format plat nomor tidak valid",
  })
  platNomor!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  nomorRangka?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  nomorMesin?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(40)
  warnaKendaraan?: string;
}


export class DtoUbahServisBerkala {
  @ApiPropertyOptional({ example: 35000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2_000_000)
  kmTerakhir?: number;

  @ApiPropertyOptional({ example: "2025-01-15" })
  @IsOptional()
  @IsDateString()
  tanggalServisTerakhir?: string;

  @ApiPropertyOptional({ example: 6, description: "Interval bulan antar servis." })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(36)
  intervalServisBulan?: number;

  @ApiPropertyOptional({ example: "2025-07-15" })
  @IsOptional()
  @IsDateString()
  tanggalServisBerikutnya?: string;
}
