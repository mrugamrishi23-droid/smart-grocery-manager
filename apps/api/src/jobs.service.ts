import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from './prisma.service';
@Injectable()
export class JobsService {
  constructor(private db: PrismaService, @InjectQueue('digest') private queue: Queue) {}
  @Cron('0 7 * * *')
  async dailyDigest() {
    const households = await this.db.household.findMany({ include: { items: { include: { inventory: true } } } });
    for (const household of households) {
      for (const item of household.items) {
        const remaining = item.inventory.reduce((n, l) => n + Math.max(0, l.qty - l.consumedQty), 0);
        if (remaining < item.minQty) await this.db.notification.create({ data: { householdId: household.id, type: 'lowstock', message: `${item.name} is running low (${remaining} remaining).` } });
        const expiring = item.inventory.filter(l => l.expiryAt && l.expiryAt.getTime() >= Date.now() && l.expiryAt.getTime() <= Date.now() + 3 * 86400000 && l.qty > l.consumedQty);
        if (expiring.length) await this.db.notification.create({ data: { householdId: household.id, type: 'expiry', message: `${item.name} has a lot expiring within 3 days.` } });
      }
      await this.queue.add('household-digest', { householdId: household.id }, { removeOnComplete: true });
    }
  }
}
