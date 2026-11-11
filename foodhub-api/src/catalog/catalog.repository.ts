// src/catalog/catalog.repository.ts
import { Injectable } from '@nestjs/common';

export interface Restaurant { id: number; name: string; area: string }

@Injectable()
export class CatalogRepository {
  private readonly restaurants: Restaurant[] = [
    { id: 1, name: 'Num Banh Chok Corner', area: 'Daun Penh' },
    { id: 2, name: 'Lok Lak House', area: 'BKK1' },
    { id: 3, name: 'Amok Garden', area: 'Toul Kork' },
  ];

  findAll(area?: string): Restaurant[] {
    return area
      ? this.restaurants.filter(r => r.area.toLowerCase() === area.toLowerCase())
      : this.restaurants;
  }

  findById(id: number): Restaurant | undefined {
    return this.restaurants.find(r => r.id === id);
  }

  exists(id: number): boolean {
    return this.restaurants.some(r => r.id === id);
  }
}
