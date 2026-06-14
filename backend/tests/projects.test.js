const request = require('supertest');
const path = require('path');
const fs = require('fs');

// Set test environment
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-yang-panjang-minimal-32-karakter-12345';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-yang-panjang-minimal-32-karakter-12345';
process.env.DB_PATH = './data/test-projects.db';
process.env.PROJECTS_ROOT = './test-projects-crud';
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'testpassword123';
process.env.FRONTEND_ORIGIN = 'http://localhost:3000';
process.env.LOG_LEVEL = 'silent';

const { closeDb, ensureDirectories } = require('../src/db/index');
const { migrate } = require('../src/db/migrate');

let app;
let accessToken;

beforeAll(async () => {
  ensureDirectories();
  migrate();

  const { seed } = require('../src/db/seed');
  await seed();

  app = require('../src/app');

  // Login untuk dapatkan token
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'admin@test.local', password: 'testpassword123' });
  accessToken = res.body.data.accessToken;
});

afterAll(() => {
  closeDb();
  // Cleanup
  const dbPath = path.resolve(__dirname, '..', process.env.DB_PATH);
  if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
  for (const ext of ['-wal', '-shm', '-journal']) {
    const p = dbPath + ext;
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  const projDir = path.resolve(__dirname, '..', process.env.PROJECTS_ROOT);
  if (fs.existsSync(projDir)) fs.rmSync(projDir, { recursive: true, force: true });
});

describe('Projects CRUD', () => {
  let createdSlug = 'test-project-one';

  it('should create a project', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Test Project One',
        slug: createdSlug,
        description: 'A test project',
        entryPoint: 'server.js',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.slug).toBe(createdSlug);
    expect(res.body.data.pm2_name).toBe(`runner-${createdSlug}`);

    // Cek folder project terbuat
    const projDir = path.resolve(__dirname, '..', process.env.PROJECTS_ROOT, createdSlug);
    expect(fs.existsSync(projDir)).toBe(true);

    // Cek ecosystem.config.js terbuat
    expect(fs.existsSync(path.join(projDir, 'ecosystem.config.js'))).toBe(true);
  });

  it('should reject duplicate slug', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Duplicate Project',
        slug: createdSlug,
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('should reject invalid slug', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Bad Slug',
        slug: 'INVALID_SLUG!!',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should reject slug with path traversal', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Evil Project',
        slug: '../evil',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should list projects', async () => {
    const res = await request(app)
      .get('/api/v1/projects')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('should get project by slug', async () => {
    const res = await request(app)
      .get(`/api/v1/projects/${createdSlug}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.slug).toBe(createdSlug);
  });

  it('should update project', async () => {
    const res = await request(app)
      .patch(`/api/v1/projects/${createdSlug}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        description: 'Updated description',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.description).toBe('Updated description');
  });

  it('should return 404 for non-existent project', async () => {
    const res = await request(app)
      .get('/api/v1/projects/non-existent-slug')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(404);
  });

  it('should delete project', async () => {
    const res = await request(app)
      .delete(`/api/v1/projects/${createdSlug}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Cek folder project terhapus
    const projDir = path.resolve(__dirname, '..', process.env.PROJECTS_ROOT, createdSlug);
    expect(fs.existsSync(projDir)).toBe(false);
  });
});
