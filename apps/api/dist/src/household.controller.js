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
exports.HouseholdController = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("./prisma.service");
let HouseholdController = class HouseholdController {
    constructor(db) {
        this.db = db;
    }
    async user(headers) {
        const token = String(headers.authorization || '').replace(/^Bearer\s+/i, '');
        if (!token)
            throw new common_1.UnauthorizedException();
        const p = new jwt_1.JwtService({ secret: process.env.JWT_SECRET || 'local-development-secret-change-me' }).verify(token);
        return p.sub;
    }
    async create(h, body) {
        const userId = await this.user(h);
        return this.db.household.create({ data: { name: body.name || 'My Household', members: { create: { userId, role: 'OWNER' } }, lists: { create: { title: 'Main List' } } } });
    }
    async all(h) {
        const userId = await this.user(h);
        return this.db.household.findMany({ where: { members: { some: { userId } } }, include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } } });
    }
    async invite(h, id, body) {
        const userId = await this.user(h);
        const owner = await this.db.householdMember.findFirst({ where: { userId, householdId: id, role: 'OWNER' } });
        if (!owner)
            throw new common_1.UnauthorizedException('Household owner access required');
        const user = await this.db.user.findUnique({ where: { email: body.email } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return this.db.householdMember.upsert({ where: { userId_householdId: { userId: user.id, householdId: id } }, update: {}, create: { userId: user.id, householdId: id, role: 'MEMBER' } });
    }
};
exports.HouseholdController = HouseholdController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "all", null);
__decorate([
    (0, common_1.Post)(':id/invite'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "invite", null);
exports.HouseholdController = HouseholdController = __decorate([
    (0, common_1.Controller)('households'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HouseholdController);
//# sourceMappingURL=household.controller.js.map