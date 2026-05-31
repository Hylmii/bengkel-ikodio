import {
  IsDateString,
  IsOptional,
  IsString,
  IsEnum,
  MaxLength,
  MinLength,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { StatusBooking } from "@prisma/client";

export class DtoBuatBooking {
  @ApiProperty({ description: "ID bengkel yang dituju" })
  @IsString()
  bengkelId!: string;

  @ApiProperty({ description: "ID kendaraan milik pengguna" })
  @IsString()
  kendaraanId!: string;

  @ApiPropertyOptional({ description: "ID layanan jika dipilih dari daftar" })
  @IsOptional()
  @IsString()
  layananId?: string;

  @ApiProperty({
    description: "Tanggal dan jam booking (ISO-8601)",
    example: "2026-06-01T09:00:00.000Z",
  })
  @IsDateString()
  jadwalServis!: string;

  @ApiPropertyOptional({ description: "Keluhan / deskripsi masalah" })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(2000)
  keluhan?: string;
}

export class DtoUbahStatusBooking {
  @ApiProperty({ enum: StatusBooking })
  @IsEnum(StatusBooking)
  status!: StatusBooking;

  @ApiPropertyOptional({ description: "Catatan dari mekanik / bengkel" })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  catatanMekanik?: string;
}

export class DtoUbahJadwalBooking {
  @ApiProperty({
    description: "Jadwal baru (ISO-8601), harus di masa depan",
    example: "2026-06-02T10:00:00.000Z",
  })
  @IsDateString()
  jadwalServis!: string;

  @ApiPropertyOptional({ description: "Alasan perubahan jadwal" })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  alasan?: string;
}
