// src/catalog/catalog.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { CatalogRepository } from './catalog.repository.js';
import type { Restaurant } from './catalog.repository.js';

@Injectable()
export class CatalogService {
  constructor(private readonly repo: CatalogRepository) {}

  findAll(area?: string): Restaurant[] {
    return this.repo.findAll(area);
  }

  findById(id: number): Restaurant {
    const r = this.repo.findById(id);
    if (!r) throw new NotFoundException(`restaurant ${id} not found`);
    return r;
  }

  restaurantExists(id: number): boolean {
    return this.repo.exists(id);
  }
}
