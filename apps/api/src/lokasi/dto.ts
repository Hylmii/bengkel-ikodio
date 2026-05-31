import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class DtoBuatLokasi {
  @ApiProperty({ description: "Label alamat (mis. Rumah, Kantor)" })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  label!: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  alamatLengkap!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  provinsi?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  kota?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  kecamatan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10)
  kodePos?: string;

  @ApiProperty({ description: "Lintang (-90..90)" })
  @IsNumber()
  @Min(-90)
  @Max(90)
  lintang!: number;

  @ApiProperty({ description: "Bujur (-180..180)" })
  @IsNumber()
  @Min(-180)
  @Max(180)
  bujur!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string;

  @ApiPropertyOptional({ description: "Jadikan alamat utama" })
  @IsOptional()
  @IsBoolean()
  isUtama?: boolean;
}

export class DtoUbahLokasi {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  alamatLengkap?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  provinsi?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  kota?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  kecamatan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10)
  kodePos?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  lintang?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  bujur?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isUtama?: boolean;
}
