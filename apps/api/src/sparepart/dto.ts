import { IsLatitude, IsLongitude, IsNumber, IsOptional, IsString, Max, Min } from "class-validator";
import { Type } from "class-transformer";

export class DtoCariSparepart {
  @IsString()
  q!: string;

  @Type(() => Number)
  @IsLatitude()
  @IsOptional()
  lat?: number;

  @Type(() => Number)
  @IsLongitude()
  @IsOptional()
  lng?: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0.1)
  @Max(100)
  @IsOptional()
  radiusKm?: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(50)
  @IsOptional()
  limit?: number;
}
