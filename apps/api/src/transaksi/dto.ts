import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import { JenisServisItem, MetodePembayaran } from "@prisma/client";

export class DtoItemServis {
  @IsEnum(JenisServisItem)
  jenis!: JenisServisItem;

  @IsString()
  @MaxLength(150)
  namaItem!: string;

  @IsOptional()
  @IsString()
  sparepartId?: string;

  @IsInt()
  @Min(1)
  @Max(9999)
  kuantitas!: number;

  // Harga satuan dikirim sebagai string supaya presisi desimal terjaga.
  @IsString()
  hargaSatuan!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string;
}

export class DtoBuatInvoice {
  @IsString()
  bookingId!: string;

  @IsEnum(MetodePembayaran)
  metode!: MetodePembayaran;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => DtoItemServis)
  items!: DtoItemServis[];

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(1440)
  kadaluarsaMenit?: number;
}

export class DtoUbahMetode {
  @IsEnum(MetodePembayaran)
  metode!: MetodePembayaran;
}

export class DtoWebhookGateway {
  @IsString()
  kodeReferensi!: string;

  @IsString()
  @MaxLength(20)
  status!: "DIBAYAR" | "KEDALUWARSA" | "DIBATALKAN";

  @IsOptional()
  @IsString()
  totalDibayar?: string;
}
