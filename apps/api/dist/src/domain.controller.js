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
exports.DomainController = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("./prisma.service");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
let DomainController = class DomainController {
    constructor(db, queue) {
        this.db = db;
        this.queue = queue;
    }
    async household(h) {
        const token = String(h.authorization || '').replace(/^Bearer\s+/i, '');
        if (!token)
            throw new common_1.UnauthorizedException();
        const p = new jwt_1.JwtService({ secret: process.env.JWT_SECRET || 'local-development-secret-change-me' }).verify(token);
        const m = await this.db.householdMember.findFirst({ where: { userId: p.sub, householdId: p.householdId } });
        if (!m)
            throw new common_1.UnauthorizedException();
        return p.householdId;
    }
    async restocks(h) {
        const householdId = await this.household(h);
        const items = await this.db.item.findMany({ where: { householdId }, include: { inventory: true } });
        const now = Date.now(), soon = now + 3 * 86400000;
        return items.flatMap(i => {
            const remaining = i.inventory.reduce((n, l) => n + Math.max(0, l.qty - l.consumedQty), 0);
            const expiring = i.inventory.filter(l => l.expiryAt && l.expiryAt.getTime() <= soon && l.expiryAt.getTime() >= now && l.qty > l.consumedQty);
            return [...(remaining < i.minQty ? [{ type: 'lowstock', item: i, remaining, suggestedQty: Math.max(1, i.minQty - remaining) }] : []), ...(expiring.length ? [{ type: 'expiry', item: i, remaining, expiryCount: expiring.length }] : [])];
        });
    }
    async apply(h) {
        const householdId = await this.household(h);
        const suggestions = await this.restocks(h);
        let list = await this.db.groceryList.findFirst({ where: { householdId }, orderBy: { createdAt: 'desc' } });
        if (!list)
            list = await this.db.groceryList.create({ data: { householdId, title: 'Main List' } });
        let added = 0;
        for (const s of suggestions)
            if (s.type === 'lowstock') {
                const exists = await this.db.groceryEntry.findFirst({ where: { listId: list.id, itemId: s.item.id, checked: false } });
                if (!exists) {
                    await this.db.groceryEntry.create({ data: { listId: list.id, itemId: s.item.id, qty: s.suggestedQty, unit: s.item.defaultUnit, source: 'lowstock' } });
                    added++;
                }
            }
        return { added };
    }
    async recipes(h) { const householdId = await this.household(h); return this.db.recipe.findMany({ where: { householdId }, include: { ingredients: true } }); }
    async createRecipe(h, b) {
        const householdId = await this.household(h);
        return this.db.recipe.create({ data: { householdId, title: b.title, stepsMd: b.stepsMd || '', ingredients: { create: (b.ingredients || []).map((i) => ({ name: i.name, itemId: i.itemId || null, qty: Number(i.qty), unit: i.unit || 'PIECE' })) } }, include: { ingredients: true } });
    }
    async recipeToList(h, id) {
        const householdId = await this.household(h);
        const recipe = await this.db.recipe.findFirst({ where: { id, householdId }, include: { ingredients: true } });
        if (!recipe)
            throw new common_1.NotFoundException();
        let list = await this.db.groceryList.findFirst({ where: { householdId }, orderBy: { createdAt: 'desc' } });
        if (!list)
            list = await this.db.groceryList.create({ data: { householdId } });
        let added = 0;
        for (const ing of recipe.ingredients) {
            const item = ing.itemId ? await this.db.item.findUnique({ where: { id: ing.itemId }, include: { inventory: true } }) : null;
            const available = item ? item.inventory.reduce((n, l) => n + Math.max(0, l.qty - l.consumedQty), 0) : 0;
            const missing = Math.max(0, ing.qty - available);
            if (missing > 0) {
                await this.db.groceryEntry.create({ data: { listId: list.id, itemId: item?.id || null, customText: item ? null : ing.name, qty: missing, unit: ing.unit, source: 'recipe' } });
                added++;
            }
        }
        return { added };
    }
    async priceHistory(h, itemId) {
        const householdId = await this.household(h);
        const item = await this.db.item.findFirst({ where: { id: itemId, householdId } });
        if (!item)
            throw new common_1.NotFoundException();
        const history = await this.db.priceHistory.findMany({ where: { itemId }, orderBy: { recordedAt: 'desc' }, take: 5 });
        const trend = history.length < 2 ? 'stable' : history[0].price > history[history.length - 1].price ? 'up' : history[0].price < history[history.length - 1].price ? 'down' : 'stable';
        return { history, trend };
    }
    async addPrice(h, b) {
        const householdId = await this.household(h);
        const item = await this.db.item.findFirst({ where: { id: b.itemId, householdId } });
        if (!item)
            throw new common_1.NotFoundException();
        return this.db.priceHistory.create({ data: { itemId: item.id, price: Number(b.price), store: b.store } });
    }
    async notifications(h) { const householdId = await this.household(h); return this.db.notification.findMany({ where: { householdId }, orderBy: { createdAt: 'desc' }, take: 50 }); }
};
exports.DomainController = DomainController;
__decorate([
    (0, common_1.Get)('suggest/restocks'),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DomainController.prototype, "restocks", null);
__decorate([
    (0, common_1.Post)('suggest/apply'),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DomainController.prototype, "apply", null);
__decorate([
    (0, common_1.Get)('recipes'),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DomainController.prototype, "recipes", null);
__decorate([
    (0, common_1.Post)('recipes'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DomainController.prototype, "createRecipe", null);
__decorate([
    (0, common_1.Post)('recipes/:recipeId/add-to-list'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Param)('recipeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DomainController.prototype, "recipeToList", null);
__decorate([
    (0, common_1.Get)('prices/item/:itemId/history'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Param)('itemId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DomainController.prototype, "priceHistory", null);
__decorate([
    (0, common_1.Post)('prices'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DomainController.prototype, "addPrice", null);
__decorate([
    (0, common_1.Get)('notifications'),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DomainController.prototype, "notifications", null);
exports.DomainController = DomainController = __decorate([
    (0, common_1.Controller)(),
    __param(1, (0, bullmq_1.InjectQueue)('digest')),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, bullmq_2.Queue])
], DomainController);
//# sourceMappingURL=domain.controller.js.map