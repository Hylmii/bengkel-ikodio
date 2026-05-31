import {
  IsArray,
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { Type } from "class-transformer";
import { SertifikasiBengkel, SpesialisasiBengkel } from "@repo/database";

export class DtoCariBengkelTerdekat {
  @Type(() => Number)
  @IsLatitude()
  lat!: number;

  @Type(() => Number)
  @IsLongitude()
  lng!: number;

  // Radius dibatasi 100 km supaya query tetap cepat.
  @Type(() => Number)
  @IsNumber()
  @Min(0.1)
  @Max(100)
  @IsOptional()
  radiusKm?: number;

  @IsOptional()
  @IsString()
  q?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(50)
  @IsOptional()
  limit?: number;
}

// DTO pendaftaran bengkel oleh pemilik. Bengkel langsung masuk antrian
// verifikasi (status MENUNGGU_VERIFIKASI di-set di service, bukan dari klien).
export class DtoDaftarBengkel {
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  nama!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  deskripsi?: string;

  @IsString()
  @MinLength(5)
  @MaxLength(500)
  alamatLengkap!: string;

  @IsString()
  @MaxLength(80)
  provinsi!: string;

  @IsString()
  @MaxLength(80)
  kota!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  kecamatan?: string;

  @IsOptional()
  @IsString()
  @Length(5, 10)
  kodePos?: string;

  @Type(() => Number)
  @IsLatitude()
  lintang!: number;

  @Type(() => Number)
  @IsLongitude()
  bujur!: number;

  // Validasi nomor telepon Indonesia sederhana: digit, +, -, spasi.
  @IsString()
  @Matches(/^[0-9+\-\s]{8,20}$/, {
    message: "Format nomor telepon tidak valid",
  })
  nomorTelepon!: string;

  // Format diharapkan: { senin: { buka: "08:00", tutup: "17:00" }, ... }.
  // Disimpan sebagai JSON, validasi struktur dilakukan di service.
  @IsObject()
  jamOperasional!: Record<string, { buka: string; tutup: string }>;

  @IsEnum(SpesialisasiBengkel)
  spesialisasi!: SpesialisasiBengkel;

  @IsOptional()
  @IsEnum(SertifikasiBengkel)
  sertifikasi?: SertifikasiBengkel;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  foto?: string[];
}
