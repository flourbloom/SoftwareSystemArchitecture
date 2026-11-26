// src/ordering/orders.service.ts — business rules live here
import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CatalogService } from '../catalog/catalog.service.js';
import { ORDER_REPOSITORY } from './order.repository.js';
import type { Order, OrderRepository } from './order.repository.js';
import { EventsPublisher } from './events.publisher.js';

const ALLOWED: Record<string, string[]> = {
  PLACED: ['COOKING', 'CANCELLED'],
  COOKING: ['DELIVERING'],
  DELIVERING: ['DELIVERED'],
};

@Injectable()
export class OrdersService {
  private readonly idempotency = new Map<string, string>();

  constructor(
    @Inject(ORDER_REPOSITORY) private readonly orders: OrderRepository,
    private readonly catalog: CatalogService,
    private readonly events: EventsPublisher,
  ) { }

  async place(restaurantId: number, items: string[], idempotencyKey?: string): Promise<Order> {
    // Idempotency check
    if (idempotencyKey && this.idempotency.has(idempotencyKey)) {
      const existing = await this.orders.get(this.idempotency.get(idempotencyKey)!);
      if (existing) return existing;
    }

    // Validate restaurant exists via catalog service
    if (!this.catalog.restaurantExists(restaurantId)) {
      throw new NotFoundException(`restaurant ${restaurantId} not found`);
    }

    const order: Order = { id: randomUUID(), restaurantId, items, status: 'PLACED' };
    await this.orders.save(order);

    this.events.publish('OrderPlaced', { orderId: order.id, restaurantId, items });

    if (idempotencyKey) this.idempotency.set(idempotencyKey, order.id);
    return order;
  }

  async get(id: string): Promise<Order> {
    const order = await this.orders.get(id);
    if (!order) throw new NotFoundException(`order ${id} not found`);
    return order;
  }

  async changeStatus(id: string, status: string): Promise<Order> {
    const order = await this.get(id);
    if (!(ALLOWED[order.status] ?? []).includes(status)) {
      throw new ConflictException(`cannot go from ${order.status} to ${status}`);
    }
    order.status = status;
    await this.orders.save(order);
    return order;
  }
}
