import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useLogger(false);
    await app.init();
  });

  it('POST /auth/login rejects bad password', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'manager@slooze.xyz',
        password: 'wrong-pass',
      })
      .expect(401);
  });

  afterEach(async () => {
    await app.close();
  });
});
