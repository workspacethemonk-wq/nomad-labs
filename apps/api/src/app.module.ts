import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { StatsController } from './stats/stats.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { RemindersModule } from './reminders/reminders.module';
import { BookingsModule } from './bookings/bookings.module';

@Module({
  imports: [PrismaModule, AuthModule, RemindersModule, BookingsModule],
  controllers: [AppController, StatsController],
  providers: [AppService],
})
export class AppModule {}
