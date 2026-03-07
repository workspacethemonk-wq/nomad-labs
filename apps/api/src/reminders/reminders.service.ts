import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RemindersService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    userId: string;
    origin: string;
    destination: string;
    date: Date;
    targetPrice: number;
  }) {
    return this.prisma.reminder.create({
      data: {
        ...data,
        isActive: true,
      },
    });
  }

  async findAllActive(userId: string) {
    return this.prisma.reminder.findMany({
      where: {
        userId,
        isActive: true,
      },
    });
  }

  async updatePrice(id: string, currentPrice: number) {
    // Logic to handle price updates could go here
    // or we just deactivate if target hit
    return this.prisma.reminder.update({
      where: { id },
      data: { updatedAt: new Date() },
    });
  }
}
