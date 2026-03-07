import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { BookingsService } from './bookings.service';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  async create(
    @Body()
    data: {
      userId: string;
      origin: string;
      destination: string;
      date: string;
      price: number;
      flightNo?: string;
    },
  ) {
    return this.bookingsService.create({
      ...data,
      date: new Date(data.date),
    });
  }

  @Get()
  async findAll(@Query('userId') userId: string) {
    return this.bookingsService.findAllByUser(userId);
  }
}
