"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const schedule_1 = require("@nestjs/schedule");
const bullmq_1 = require("@nestjs/bullmq");
const jwt_1 = require("@nestjs/jwt");
const digest_processor_1 = require("./digest.processor");
const prisma_service_1 = require("./prisma.service");
const household_auth_guard_1 = require("./household-auth.guard");
const auth_module_1 = require("./auth.module");
const household_controller_1 = require("./household.controller");
const grocery_controller_1 = require("./grocery.controller");
const domain_controller_1 = require("./domain.controller");
const import_controller_1 = require("./import.controller");
const jobs_service_1 = require("./jobs.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            auth_module_1.AuthModule,
            jwt_1.JwtModule.register({ secret: process.env.JWT_SECRET || 'local-development-secret-change-me', signOptions: { expiresIn: '7d' } }),
            throttler_1.ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
            schedule_1.ScheduleModule.forRoot(),
            bullmq_1.BullModule.forRoot({ connection: { host: process.env.REDIS_HOST || 'localhost', port: Number(process.env.REDIS_PORT || 6379) } }),
            bullmq_1.BullModule.registerQueue({ name: 'digest' }),
        ],
        controllers: [household_controller_1.HouseholdController, grocery_controller_1.GroceryController, domain_controller_1.DomainController, import_controller_1.ImportController],
        providers: [prisma_service_1.PrismaService, jobs_service_1.JobsService, digest_processor_1.DigestProcessor, { provide: core_1.APP_GUARD, useClass: throttler_1.ThrottlerGuard }, { provide: core_1.APP_GUARD, useClass: household_auth_guard_1.HouseholdAuthGuard }],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map