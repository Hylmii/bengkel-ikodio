import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";
import { StatusChat } from "@prisma/client";

export class DtoBuatChat {
  @IsString()
  bengkelId!: string;

  @IsOptional()
  @IsString()
  kendaraanId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  judulSingkat?: string;

  @IsString()
  @MaxLength(2000)
  pesanAwal!: string;
}

export class DtoKirimPesan {
  @IsString()
  @MaxLength(2000)
  isi!: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @IsString({ each: true })
  lampiran?: string[];
}

export class DtoUbahStatusChat {
  @IsEnum(StatusChat)
  status!: StatusChat;
}

export class DtoTugaskanMekanikChat {
  @IsOptional()
  @IsString()
  mekanikId?: string | null;
}
