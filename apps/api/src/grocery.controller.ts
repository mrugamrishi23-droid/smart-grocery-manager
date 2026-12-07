import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service';
@Controller()
export class GroceryController {
  constructor(private db: PrismaService) {}
  private async context(headers: any) {
    const token = String(headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException();
    const p = new JwtService({ secret: process.env.JWT_SECRET || 'local-development-secret-change-me' }).verify(token);
    const member = await this.db.householdMember.findFirst({ where: { userId: p.sub, householdId: p.householdId } });
    if (!member) throw new UnauthorizedException('Household membership required');
    return { userId: p.sub as string, householdId: p.householdId as string };
  }
  @Post('inventory/items') async createItem(@Headers() h: any, @Body() b: any) {
    const c = await this.context(h);
    return this.db.item.create({ data: { householdId: c.householdId, name: b.name, barcode: b.barcode, defaultUnit: b.defaultUnit || 'PIECE', minQty: Number(b.minQty ?? 1), category: b.category, preferredStore: b.preferredStore, preferredAisle: b.preferredAisle } });
  }
  @Get('inventory/items') async items(@Headers() h: any) { const c = await this.context(h); return this.db.item.findMany({ where: { householdId: c.householdId }, include: { inventory: true } }); }
  @Patch('inventory/items/:id') async patchItem(@Headers() h: any, @Param('id') id: string, @Body() b: any) {
    const c = await this.context(h); const item = await this.db.item.findFirst({ where: { id, householdId: c.householdId } }); if (!item) throw new NotFoundException();
    return this.db.item.update({ where: { id }, data: { name: b.name, minQty: b.minQty === undefined ? undefined : Number(b.minQty), preferredStore: b.preferredStore, preferredAisle: b.preferredAisle, category: b.category } });
  }
  @Post('inventory/lots') async addLot(@Headers() h: any, @Body() b: any) {
    const c = await this.context(h); const item = await this.db.item.findFirst({ where: { id: b.itemId, householdId: c.householdId } }); if (!item) throw new NotFoundException('Item not found');
    return this.db.inventoryLot.create({ data: { itemId: item.id, qty: Number(b.qty), unit: b.unit || item.defaultUnit, expiryAt: b.expiryAt ? new Date(b.expiryAt) : null, notes: b.notes } });
  }
  @Post('inventory/consume') async consume(@Headers() h: any, @Body() b: any) {
    const c = await this.context(h); const lot = await this.db.inventoryLot.findFirst({ where: { id: b.lotId, item: { householdId: c.householdId } } }); if (!lot) throw new NotFoundException('Lot not found');
    const amount = Number(b.qty); if (!Number.isFinite(amount) || amount <= 0 || lot.consumedQty + amount > lot.qty) throw new Error('Invalid consume quantity');
    return this.db.inventoryLot.update({ where: { id: lot.id }, data: { consumedQty: { increment: amount } } });
  }
  @Get('inventory/overview') async overview(@Headers() h: any) {
    const c = await this.context(h); const lots = await this.db.inventoryLot.findMany({ where: { item: { householdId: c.householdId } }, include: { item: true }, orderBy: { expiryAt: 'asc' } });
    return lots.map(l => ({ ...l, remainingQty: Math.max(0, l.qty - l.consumedQty) })).filter(l => l.remainingQty > 0);
  }
  @Get('list/current') async currentList(@Headers() h: any) {
    const c = await this.context(h); let list = await this.db.groceryList.findFirst({ where: { householdId: c.householdId }, orderBy: { createdAt: 'desc' }, include: { entries: { include: { item: true }, orderBy: { id: 'asc' } } } });
    if (!list) list = await this.db.groceryList.create({ data: { householdId: c.householdId, title: 'Main List' }, include: { entries: { include: { item: true } } } });
    return list;
  }
  @Post('list/:listId/add') async addEntry(@Headers() h: any, @Param('listId') listId: string, @Body() b: any) {
    const c = await this.context(h); const list = await this.db.groceryList.findFirst({ where: { id: listId, householdId: c.householdId } }); if (!list) throw new NotFoundException();
    return this.db.groceryEntry.create({ data: { listId, itemId: b.itemId || null, customText: b.customText || null, qty: b.qty == null ? null : Number(b.qty), unit: b.unit || null, source: b.source || 'manual' }, include: { item: true } });
  }
  @Patch('list/entry/:id/check') async check(@Headers() h: any, @Param('id') id: string, @Body() b: any) {
    const c = await this.context(h); const e = await this.db.groceryEntry.findFirst({ where: { id, list: { householdId: c.householdId } } }); if (!e) throw new NotFoundException();
    return this.db.groceryEntry.update({ where: { id }, data: { checked: Boolean(b.checked) } });
  }
  @Delete('list/entry/:id') async remove(@Headers() h: any, @Param('id') id: string) {
    const c = await this.context(h); const e = await this.db.groceryEntry.findFirst({ where: { id, list: { householdId: c.householdId } } }); if (!e) throw new NotFoundException();
    return this.db.groceryEntry.delete({ where: { id } });
  }
}
