import { Controller, Post, Body } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface SyncUserDto {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
}

@Controller('auth')
export class AuthController {
  constructor(private prisma: PrismaService) {}

  @Post('sync')
  async syncUser(@Body() userData: SyncUserDto) {
    return this.prisma.user.upsert({
      where: { id: userData.id },
      update: {
        email: userData.email,
        fullName: userData.fullName,
        avatarUrl: userData.avatarUrl,
      },
      create: {
        id: userData.id,
        email: userData.email,
        fullName: userData.fullName,
        avatarUrl: userData.avatarUrl,
      },
    });
  }
}
