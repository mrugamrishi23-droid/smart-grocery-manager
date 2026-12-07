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
exports.ImportController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("./prisma.service");
const axios_1 = require("axios");
const multer_1 = require("multer");
let ImportController = class ImportController {
    constructor(db) {
        this.db = db;
    }
    async household(h) {
        const token = String(h.authorization || '').replace(/^Bearer\s+/i, '');
        if (!token) {
            throw new common_1.UnauthorizedException();
        }
        const jwt = new jwt_1.JwtService({
            secret: process.env.JWT_SECRET ||
                'local-development-secret-change-me',
        });
        const payload = jwt.verify(token);
        const member = await this.db.householdMember.findFirst({
            where: {
                userId: payload.sub,
                householdId: payload.householdId,
            },
        });
        if (!member) {
            throw new common_1.UnauthorizedException();
        }
        return payload.householdId;
    }
    async receipt(h, file) {
        if (!file) {
            throw new common_1.BadRequestException('Receipt file is required');
        }
        const householdId = await this.household(h);
        const FormData = require('form-data');
        const form = new FormData();
        form.append('file', file.buffer, {
            filename: file.originalname,
            contentType: file.mimetype,
        });
        const parsed = await axios_1.default.post(`${process.env.INGEST_URL || 'http://localhost:8000'}/ocr/receipt`, form, {
            headers: form.getHeaders(),
        });
        const imported = [];
        for (const row of parsed.data.items || []) {
            let item = await this.db.item.findFirst({
                where: {
                    householdId,
                    name: row.name,
                },
            });
            if (!item) {
                item = await this.db.item.create({
                    data: {
                        householdId,
                        name: row.name,
                        defaultUnit: row.unit || 'PIECE',
                        category: row.category || 'Other',
                    },
                });
            }
            const lot = await this.db.inventoryLot.create({
                data: {
                    itemId: item.id,
                    qty: Number(row.qty || 1),
                    unit: row.unit || item.defaultUnit,
                },
            });
            const price = row.price == null
                ? null
                : await this.db.priceHistory.create({
                    data: {
                        itemId: item.id,
                        price: Number(row.price),
                        store: row.store || null,
                    },
                });
            imported.push({
                item,
                lot,
                price,
            });
        }
        return { imported };
    }
    async barcode(h, code) {
        await this.household(h);
        const result = await axios_1.default.get(`${process.env.INGEST_URL || 'http://localhost:8000'}/barcode/${encodeURIComponent(code)}`);
        return result.data;
    }
};
exports.ImportController = ImportController;
__decorate([
    (0, common_1.Post)('receipt'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.memoryStorage)(),
        limits: {
            fileSize: 8 * 1024 * 1024,
        },
        fileFilter: (_req, file, cb) => {
            const allowedTypes = [
                'image/jpeg',
                'image/png',
                'image/webp',
                'application/pdf',
            ];
            if (allowedTypes.includes(file.mimetype)) {
                cb(null, true);
            }
            else {
                cb(new common_1.BadRequestException('Only JPG, PNG, WEBP and PDF files are accepted'), false);
            }
        },
    })),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ImportController.prototype, "receipt", null);
__decorate([
    (0, common_1.Get)('barcode/:code'),
    __param(0, (0, common_1.Headers)()),
    __param(1, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ImportController.prototype, "barcode", null);
exports.ImportController = ImportController = __decorate([
    (0, common_1.Controller)('import'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ImportController);
//# sourceMappingURL=import.controller.js.map