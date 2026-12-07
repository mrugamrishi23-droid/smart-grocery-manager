import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bullmq';
import { JwtModule } from '@nestjs/jwt';
import { DigestProcessor } from './digest.processor';
import { PrismaService } from './prisma.service';
import { HouseholdAuthGuard } from './household-auth.guard';
import { AuthModule } from './auth.module';
import { HouseholdController } from './household.controller';
import { GroceryController } from './grocery.controller';
import { DomainController } from './domain.controller';
import { ImportController } from './import.controller';
import { JobsService } from './jobs.service';
@Module({
  imports: [
    AuthModule,
    JwtModule.register({ secret: process.env.JWT_SECRET || 'local-development-secret-change-me', signOptions: { expiresIn: '7d' } }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    ScheduleModule.forRoot(),
    BullModule.forRoot({ connection: { host: process.env.REDIS_HOST || 'localhost', port: Number(process.env.REDIS_PORT || 6379) } }),
    BullModule.registerQueue({ name: 'digest' }),
  ],
  controllers: [HouseholdController, GroceryController, DomainController, ImportController],
  providers: [PrismaService, JobsService, DigestProcessor, { provide: APP_GUARD, useClass: ThrottlerGuard }, { provide: APP_GUARD, useClass: HouseholdAuthGuard }],
})
export class AppModule {}
