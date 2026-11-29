import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getDb, resetDb, getPool, resetPool } from '../src/prisma/db';

describe('Security Guard: Live Database Wipe Prevention', () => {
  let originalUrl: string | undefined;
  let originalNodeEnv: string | undefined;

  beforeEach(() => {
    originalUrl = process.env.DATABASE_URL;
    originalNodeEnv = process.env.NODE_ENV;
  });

  afterEach(() => {
    process.env.DATABASE_URL = originalUrl;
    process.env.NODE_ENV = originalNodeEnv;
    resetDb();
    resetPool();
  });

  it('getDb() canlı Supabase URL gördüğünde hata fırlatıp bağlantıyı engellemeli', () => {
    resetDb();
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_URL = 'postgresql://postgres:pass@aws-0-eu-central-1.pooler.supabase.com:6543/postgres';

    expect(() => getDb()).toThrow(/SECURITY ALERT: Test environment attempted to connect to live Supabase database/);
  });

  it('getPool() canlı Supabase URL gördüğünde hata fırlatıp bağlantıyı engellemeli', () => {
    resetPool();
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_URL = 'postgresql://postgres:pass@aws-0-eu-central-1.pooler.supabase.com:6543/postgres';

    expect(() => getPool()).toThrow(/SECURITY ALERT: Test environment attempted to connect to live Supabase database via Pool/);
  });

  it('getDb() ve getPool() güvenli lokal/container URL ile normal çalışabilmeli', () => {
    resetDb();
    resetPool();
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_URL = 'postgresql://test:test@127.0.0.1:5432/testdb';

    expect(() => getDb()).not.toThrow();
    expect(() => getPool()).not.toThrow();
  });
});

describe('Security Guard: JWT Secret Fail-Closed Protection', () => {
  let originalJwtSecret: string | undefined;

  beforeEach(() => {
    originalJwtSecret = process.env.JWT_SECRET;
  });

  afterEach(() => {
    if (originalJwtSecret !== undefined) {
      process.env.JWT_SECRET = originalJwtSecret;
    } else {
      delete process.env.JWT_SECRET;
    }
  });

  it("JWT_SECRET tanımlı değilken 'default_secret' ile imzalanmış sahte admin tokenı içeri alınmamalı (500 dönmeli)", async () => {
    const request = (await import('supertest')).default;
    const jwt = (await import('jsonwebtoken')).default;
    const app = (await import('../src/app')).default;

    delete process.env.JWT_SECRET;

    const forgedAdminToken = jwt.sign(
      { id: 'attacker-id', email: 'attacker@evil.com', isAdmin: true },
      'default_secret',
      { expiresIn: '1h' }
    );

    const res = await request(app)
      .get('/admin/invites')
      .set('Authorization', `Bearer ${forgedAdminToken}`);

    expect(res.status).toBe(500);
  });

  it("JWT_SECRET tanımlı değilken kayıt ve giriş işlemleri 'default_secret' ile token üretmemeli (500 dönmeli)", async () => {
    const request = (await import('supertest')).default;
    const bcrypt = (await import('bcryptjs')).default;
    const app = (await import('../src/app')).default;
    const { db } = await import('../src/prisma/db');

    await db.orm.public.InviteCode.where({}).delete();
    await db.orm.public.User.where({}).delete();
    await db.orm.public.InviteCode.create({ code: 'SEC-INV-1' });
    const hashedPassword = await bcrypt.hash('password123', 10);
    await db.orm.public.User.create({
      email: 'existing_sec@uni.edu',
      password: hashedPassword,
      isAdmin: false,
    });

    delete process.env.JWT_SECRET;

    const registerRes = await request(app)
      .post('/auth/register')
      .send({
        email: 'sec_test@uni.edu',
        password: 'password123',
        inviteCode: 'SEC-INV-1',
      });

    expect(registerRes.status).toBe(500);

    const loginRes = await request(app)
      .post('/auth/login')
      .send({
        email: 'existing_sec@uni.edu',
        password: 'password123',
      });

    expect(loginRes.status).toBe(500);
  });
});
