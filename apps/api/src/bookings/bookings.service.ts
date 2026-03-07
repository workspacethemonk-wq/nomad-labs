import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    userId: string;
    origin: string;
    destination: string;
    date: Date;
    price: number;
    flightNo?: string;
  }) {
    return this.prisma.booking.create({
      data,
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
