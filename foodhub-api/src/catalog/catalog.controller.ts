// src/catalog/catalog.controller.ts
// Only handles HTTP — no business logic here.
import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { CatalogService } from './catalog.service.js';

@Controller('v1/restaurants')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get()
  listRestaurants(@Query('area') area?: string) {
    return this.catalog.findAll(area);
  }

  @Get(':id')
  getRestaurant(@Param('id', ParseIntPipe) id: number) {
    return this.catalog.findById(id);
  }
}
