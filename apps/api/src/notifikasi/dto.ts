import { IsBooleanString, IsOptional, IsString, MaxLength } from "class-validator";

export class DtoTandaiBaca {
  @IsOptional()
  @IsBooleanString()
  semua?: string;
}

export class DtoKueriNotifikasi {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  jenis?: string;

  @IsOptional()
  @IsBooleanString()
  belumDibaca?: string;

  @IsOptional()
  @IsString()
  limit?: string;
}
