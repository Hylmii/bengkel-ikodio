import { Controller, Get, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

import { SparepartService } from "./sparepart.service";
import { DtoCariSparepart } from "./dto";

@ApiTags("Sparepart")
@Controller("sparepart")
export class SparepartController {
  constructor(private readonly sparepartService: SparepartService) {}

  @Get("cari")
  cari(@Query() dto: DtoCariSparepart) {
    return this.sparepartService.cari({
      kataKunci: dto.q,
      lat: dto.lat,
      lng: dto.lng,
      radiusKm: dto.radiusKm,
      limit: dto.limit,
    });
  }
}
