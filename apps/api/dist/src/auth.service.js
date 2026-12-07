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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("./prisma.service");
const bcrypt = require("bcrypt");
let AuthService = class AuthService {
    constructor(db, jwt) {
        this.db = db;
        this.jwt = jwt;
    }
    async register(data) {
        if (await this.db.user.findUnique({ where: { email: data.email } }))
            throw new common_1.ConflictException('Email already registered');
        const user = await this.db.user.create({ data: { ...data, password: await bcrypt.hash(data.password, 10) } });
        const household = await this.db.household.create({ data: { name: `${user.name}'s Household`, members: { create: { userId: user.id, role: 'OWNER' } }, lists: { create: { title: 'Main List' } } } });
        return this.session(user.id, user.email, user.name, household.id);
    }
    async login(email, password) {
        const user = await this.db.user.findUnique({ where: { email } });
        if (!user || !(await bcrypt.compare(password, user.password)))
            throw new common_1.UnauthorizedException('Invalid email or password');
        const membership = await this.db.householdMember.findFirst({ where: { userId: user.id }, include: { household: true } });
        return this.session(user.id, user.email, user.name, membership?.householdId || '');
    }
    session(id, email, name, householdId) {
        return { accessToken: this.jwt.sign({ sub: id, email, householdId }), user: { id, email, name }, householdId };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map