import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { RemindersService } from './reminders.service';

@Controller('reminders')
export class RemindersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Post()
  async create(
    @Body()
    data: {
      userId: string;
      origin: string;
      destination: string;
      date: string;
      targetPrice: number;
    },
  ) {
    return this.remindersService.create({
      ...data,
      date: new Date(data.date),
    });
  }

  @Get()
  async findAll(@Query('userId') userId: string) {
    return this.remindersService.findAllActive(userId);
  }
}
