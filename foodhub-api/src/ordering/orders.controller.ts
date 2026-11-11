// src/ordering/orders.controller.ts — only handles HTTP
import { Body, Controller, Get, Headers, Param, Patch, Post } from '@nestjs/common';
import { OrdersService } from './orders.service.js';

@Controller('v1/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  place(
    @Body('restaurantId') restaurantId: number,
    @Body('items') items: string[],
    @Headers('idempotency-key') key?: string,
  ) {
    return this.ordersService.place(restaurantId, items, key);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.ordersService.get(id);
  }

  @Patch(':id/status')
  changeStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.ordersService.changeStatus(id, status);
  }
}
