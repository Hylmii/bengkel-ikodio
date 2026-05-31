import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export class DtoBuatUlasan {
  @IsString()
  bengkelId!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  komentar?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fotoBukti?: string[];
}

export class DtoBalasUlasan {
  @IsString()
  @MaxLength(2000)
  isi!: string;
}

export class DtoLaporUlasan {
  @IsString()
  @MaxLength(500)
  alasan!: string;
}
