import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { EventsPublisher } from './../src/ordering/events.publisher.js';

describe('HealthController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(EventsPublisher)
      .useValue({ publish: () => ({}) })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET /whoami returns the instance hostname', async () => {
    const res = await request(app.getHttpServer()).get('/whoami').expect(200);
    expect(res.body).toEqual({
      instance: expect.any(String),
    });
    expect((res.body as { instance: string }).instance.length).toBeGreaterThan(0);
  });

  afterEach(async () => {
    await app.close();
  });
});
