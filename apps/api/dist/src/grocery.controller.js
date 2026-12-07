"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroceryController = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("./prisma.service");
let GroceryController = class GroceryController {
    constructor(db) {
        this.db = db;
    }
    async context(headers) {
        const token = String(headers.authorization || '').replace(/^Bearer\s+/i, '');
        if (!token)
            throw new common_1.UnauthorizedException();
        const p = new jwt_1.JwtService({ secret: process.env.JWT_SECRET || 'local-development-secret-change-me' }).verify(token);
        const member = await this.db.householdMember.findFirst({ where: { userId: p.sub, householdId: p.householdId } });
        if (!member)
            throw new common_1.UnauthorizedException('Household membership required');
        return { userId: p.sub, householdId: p.householdId };
    }
    async createItem(h, b) {
        const c = await this.context(h);
        return this.db.item.create({ data: { householdId: c.householdId, name: b.name, barcode: b.barcode, defaultUnit: b.defaultUnit || 'PIECE', minQty: Number(b.minQty ?? 1), category: b.category, preferredStore: b.preferredStore, preferredAisle: b.preferredAisle } });
    }
    async items(h) { const c = await this.context(h); return this.db.item.findMany({ where: { householdId: c.householdId }, include: { inventory: true } }); }
    async patchItem(h, id, b) {
        const c = await this.context(h);
        const item = await this.db.item.findFirst({ where: { id, householdId: c.householdId } });
        if (!item)
            throw new common_1.NotFoundException();
        return this.db.item.update({ where: { id }, data: { name: b.name, minQty: b.minQty === undefined ? undefined : Number(b.minQty), preferredStore: b.preferredStore, preferredAisle: b.preferredAisle, category: b.category } });
    }
    async addLot(h, b) {
        const c = await this.context(h);
        const item = await this.db.item.findFirst({ where: { id: b.itemId, householdId: c.householdId } });
        if (!item)
            throw new common_1.NotFoundException('Item not found');
        return this.db.inventoryLot.create({ data: { itemId: item.id, qty: Number(b.qty), unit: b.unit || item.defaultUnit, expiryAt: b.expiryAt ? new Date(b.expiryAt) : null, notes: b.notes } });
    }
    async consume(h, b) {
        const c = await this.context(h);
        const lot = await this.db.inventoryLot.findFirst({ where: { id: b.lotId, item: { householdId: c.householdId } } });
        if (!lot)
            throw new common_1.NotFoundException('Lot not found');
        const amount = Number(b.qty);
        if (!Number.isFinite(amount) || amount <= 0 || lot.consumedQty + amount > lot.qty)
            throw new Error('Invalid consume quantity');
        return this.db.inventoryLot.update({ where: { id: lot.id }, data: { consumedQty: { increment: amount } } });
    }
    async overview(h) {
        const c = await this.context(h);
        const lots = await this.db.inventoryLot.findMany({ where: { item: { householdId: c.householdId } }, include: { item: true }, orderBy: { expiryAt: 'asc' } });
        return lots.map(l => ({ ...l, remainingQty: Math.max(0, l.qty - l.consumedQty) })).filter(l => l.remainingQty > 0);
    }
    async currentList(h) {
        const c = await this.context(h);
        let list = await this.db.groceryList.findFirst({ where: { householdId: c.householdId }, orderBy: { createdAt: 'desc' }, include: { entries: { include: { item: true }, orderBy: { id: 'asc' } } } });
        if (!list)
            list = await this.db.groceryList.create({ data: { householdId: c.householdId, title: 'Main List' }, include: { entries: { include: { item: true } } } });
        return list;
    }
    async addEntry(h, listId, b) {
        const c = await this.context(h);
        const list = await this.db.groceryList.findFirst({ where: { id: listId, householdId: c.householdId } });
        if (!list)
            throw new common_1.NotFoundException();
        return this.db.groceryEntry.create({ data: { listId, itemId: b.itemId || null, customText: b.customText || null, qty: b.qty == null ? null : Number(b.qty), unit: b.unit || null, source: b.source || 'manual' }, include: { item: true } });
    }
    async check(h, id, b) {
        const c = await this.context(h);
        const e = await this.db.groceryEntry.findFirst({ where: { id, list: { householdId: c.householdId } } });
        if (!e)
            throw new common_1.NotFoundException();
        return this.db.groceryEntry.update({ where: { id }, data: { checked: Boolean(b.checked) } });
    }
    async remove(h, id) {
        const c = await this.context(h);
        const e = await this.db.groceryEntry.findFirst({ where: { id, list: { householdId: c.householdId } } });
        if (!e)
            throw new common_1.NotFoundException();
        return this.db.groceryEntry.delete({ where: { id } });
    }
};
exports.GroceryController = GroceryController;
__decorate([
    (0, common_1.Post)('inventory/items'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "createItem", null);
__decorate([
    (0, common_1.Get)('inventory/items'),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "items", null);
__decorate([
    (0, common_1.Patch)('inventory/items/:id'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "patchItem", null);
__decorate([
    (0, common_1.Post)('inventory/lots'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "addLot", null);
__decorate([
    (0, common_1.Post)('inventory/consume'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "consume", null);
__decorate([
    (0, common_1.Get)('inventory/overview'),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "overview", null);
__decorate([
    (0, common_1.Get)('list/current'),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "currentList", null);
__decorate([
    (0, common_1.Post)('list/:listId/add'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Param)('listId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "addEntry", null);
__decorate([
    (0, common_1.Patch)('list/entry/:id/check'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "check", null);
__decorate([
    (0, common_1.Delete)('list/entry/:id'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], GroceryController.prototype, "remove", null);
exports.GroceryController = GroceryController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GroceryController);
//# sourceMappingURL=grocery.controller.js.map