import { Body, Controller, Get, Headers, Param, Post, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service';
import { Cron } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
@Controller()
export class DomainController {
  constructor(private db: PrismaService, @InjectQueue('digest') private queue: Queue) {}
  private async household(h: any) {
    const token = String(h.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException();
    const p = new JwtService({ secret: process.env.JWT_SECRET || 'local-development-secret-change-me' }).verify(token);
    const m = await this.db.householdMember.findFirst({ where: { userId: p.sub, householdId: p.householdId } });
    if (!m) throw new UnauthorizedException();
    return p.householdId as string;
  }
  @Get('suggest/restocks') async restocks(@Headers() h: any) {
    const householdId = await this.household(h);
    const items = await this.db.item.findMany({ where: { householdId }, include: { inventory: true } });
    const now = Date.now(), soon = now + 3 * 86400000;
    return items.flatMap(i => {
      const remaining = i.inventory.reduce((n, l) => n + Math.max(0, l.qty - l.consumedQty), 0);
      const expiring = i.inventory.filter(l => l.expiryAt && l.expiryAt.getTime() <= soon && l.expiryAt.getTime() >= now && l.qty > l.consumedQty);
      return [...(remaining < i.minQty ? [{ type: 'lowstock', item: i, remaining, suggestedQty: Math.max(1, i.minQty - remaining) }] : []), ...(expiring.length ? [{ type: 'expiry', item: i, remaining, expiryCount: expiring.length }] : [])];
    });
  }
  @Post('suggest/apply') async apply(@Headers() h: any) {
    const householdId = await this.household(h); const suggestions = await this.restocks(h);
    let list = await this.db.groceryList.findFirst({ where: { householdId }, orderBy: { createdAt: 'desc' } });
    if (!list) list = await this.db.groceryList.create({ data: { householdId, title: 'Main List' } });
    let added = 0;
    for (const s of suggestions as any[]) if (s.type === 'lowstock') {
      const exists = await this.db.groceryEntry.findFirst({ where: { listId: list.id, itemId: s.item.id, checked: false } });
      if (!exists) { await this.db.groceryEntry.create({ data: { listId: list.id, itemId: s.item.id, qty: s.suggestedQty, unit: s.item.defaultUnit, source: 'lowstock' } }); added++; }
    }
    return { added };
  }
  @Get('recipes') async recipes(@Headers() h: any) { const householdId = await this.household(h); return this.db.recipe.findMany({ where: { householdId }, include: { ingredients: true } }); }
  @Post('recipes') async createRecipe(@Headers() h: any, @Body() b: any) {
    const householdId = await this.household(h);
    return this.db.recipe.create({ data: { householdId, title: b.title, stepsMd: b.stepsMd || '', ingredients: { create: (b.ingredients || []).map((i: any) => ({ name: i.name, itemId: i.itemId || null, qty: Number(i.qty), unit: i.unit || 'PIECE' })) } }, include: { ingredients: true } });
  }
  @Post('recipes/:recipeId/add-to-list') async recipeToList(@Headers() h: any, @Param('recipeId') id: string) {
    const householdId = await this.household(h); const recipe = await this.db.recipe.findFirst({ where: { id, householdId }, include: { ingredients: true } }); if (!recipe) throw new NotFoundException();
    let list = await this.db.groceryList.findFirst({ where: { householdId }, orderBy: { createdAt: 'desc' } }); if (!list) list = await this.db.groceryList.create({ data: { householdId } });
    let added = 0;
    for (const ing of recipe.ingredients) {
      const item = ing.itemId ? await this.db.item.findUnique({ where: { id: ing.itemId }, include: { inventory: true } }) : null;
      const available = item ? item.inventory.reduce((n, l) => n + Math.max(0, l.qty - l.consumedQty), 0) : 0;
      const missing = Math.max(0, ing.qty - available);
      if (missing > 0) { await this.db.groceryEntry.create({ data: { listId: list.id, itemId: item?.id || null, customText: item ? null : ing.name, qty: missing, unit: ing.unit, source: 'recipe' } }); added++; }
    }
    return { added };
  }
  @Get('prices/item/:itemId/history') async priceHistory(@Headers() h: any, @Param('itemId') itemId: string) {
    const householdId = await this.household(h); const item = await this.db.item.findFirst({ where: { id: itemId, householdId } }); if (!item) throw new NotFoundException();
    const history = await this.db.priceHistory.findMany({ where: { itemId }, orderBy: { recordedAt: 'desc' }, take: 5 });
    const trend = history.length < 2 ? 'stable' : history[0].price > history[history.length - 1].price ? 'up' : history[0].price < history[history.length - 1].price ? 'down' : 'stable';
    return { history, trend };
  }
  @Post('prices') async addPrice(@Headers() h: any, @Body() b: any) {
    const householdId = await this.household(h); const item = await this.db.item.findFirst({ where: { id: b.itemId, householdId } }); if (!item) throw new NotFoundException();
    return this.db.priceHistory.create({ data: { itemId: item.id, price: Number(b.price), store: b.store } });
  }
  @Get('notifications') async notifications(@Headers() h: any) { const householdId = await this.household(h); return this.db.notification.findMany({ where: { householdId }, orderBy: { createdAt: 'desc' }, take: 50 }); }
}
