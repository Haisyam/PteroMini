const request = require('supertest');
const path = require('path');
const fs = require('fs');

// Set test environment sebelum load app
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-yang-panjang-minimal-32-karakter-12345';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-yang-panjang-minimal-32-karakter-12345';
process.env.DB_PATH = './data/test-auth.db';
process.env.PROJECTS_ROOT = './test-projects';
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'testpassword123';
process.env.FRONTEND_ORIGIN = 'http://localhost:3000';
process.env.LOG_LEVEL = 'silent';

const { getDb, closeDb, ensureDirectories } = require('../src/db/index');
const { migrate } = require('../src/db/migrate');

let app;
let accessToken;

beforeAll(async () => {
  // Setup test database
  ensureDirectories();
  migrate();

  // Seed admin user
  const { seed } = require('../src/db/seed');
  await seed();

  // Load app setelah setup database
  app = require('../src/app');
});

afterAll(() => {
  closeDb();
  // Cleanup test database
  const dbPath = path.resolve(__dirname, '..', process.env.DB_PATH);
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }
  // Cleanup WAL files
  for (const ext of ['-wal', '-shm', '-journal']) {
    const walPath = dbPath + ext;
    if (fs.existsSync(walPath)) fs.unlinkSync(walPath);
  }
});

describe('Auth - Login', () => {
  it('should login successfully with correct credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.local',
        password: 'testpassword123',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
    expect(res.body.data.user.email).toBe('admin@test.local');
    expect(res.body.data.user.role).toBe('admin');

    // Simpan token untuk test selanjutnya
    accessToken = res.body.data.accessToken;
  });

  it('should fail login with wrong password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.local',
        password: 'wrongpassword',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Email atau password salah');
  });

  it('should fail login with non-existent email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'nonexistent@test.local',
        password: 'testpassword123',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should fail login with empty body', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should fail login with invalid email format', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'not-an-email',
        password: 'testpassword123',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('Auth - Protected Routes', () => {
  it('should fail /auth/me without token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should fail /auth/me with invalid token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid-token');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should succeed /auth/me with valid token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe('admin@test.local');
    // Password hash tidak boleh ada di response
    expect(res.body.data.password_hash).toBeUndefined();
  });

  it('should fail /projects without token', async () => {
    const res = await request(app).get('/api/v1/projects');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
