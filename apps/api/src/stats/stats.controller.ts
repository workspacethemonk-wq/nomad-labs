import { Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('stats')
export class StatsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getStats(@Query('userId') userId: string) {
    const [totalBookings, activeReminders] = await Promise.all([
      this.prisma.booking.count({ where: { userId } }),
      this.prisma.reminder.count({ where: { userId, isActive: true } }),
    ]);

    return {
      totalBookings,
      activeReminders,
    };
  }
}
