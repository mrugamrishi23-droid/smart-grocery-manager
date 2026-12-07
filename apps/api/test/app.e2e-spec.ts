import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Smart Grocery API', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });
  afterAll(async () => { await app.close(); });
  it('serves auth route validation rather than an unhandled server error', async () => {
    const response = await request(app.getHttpServer()).post('/auth/login').send({});
    expect([400, 401]).toContain(response.status);
  });
});
