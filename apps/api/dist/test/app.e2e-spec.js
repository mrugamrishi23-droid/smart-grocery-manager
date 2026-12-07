"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const request = require("supertest");
const app_module_1 = require("../src/app.module");
describe('Smart Grocery API', () => {
    let app;
    beforeAll(async () => {
        const moduleRef = await testing_1.Test.createTestingModule({ imports: [app_module_1.AppModule] }).compile();
        app = moduleRef.createNestApplication();
        await app.init();
    });
    afterAll(async () => { await app.close(); });
    it('serves auth route validation rather than an unhandled server error', async () => {
        const response = await request(app.getHttpServer()).post('/auth/login').send({});
        expect([400, 401]).toContain(response.status);
    });
});
//# sourceMappingURL=app.e2e-spec.js.map