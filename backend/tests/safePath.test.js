const path = require('path');
const { safePath, isBlockedFile, validatePath } = require('../src/services/safePath');

const PROJECT_ROOT = path.resolve(__dirname, '..', 'test-project-root');

describe('safePath', () => {
  it('should accept "." (current directory)', () => {
    const result = safePath(PROJECT_ROOT, '.');
    expect(result).toBe(PROJECT_ROOT);
  });

  it('should accept "src/index.js"', () => {
    const result = safePath(PROJECT_ROOT, 'src/index.js');
    expect(result).toBe(path.join(PROJECT_ROOT, 'src', 'index.js'));
  });

  it('should accept nested valid path', () => {
    const result = safePath(PROJECT_ROOT, 'src/utils/helper.js');
    expect(result).toBe(path.join(PROJECT_ROOT, 'src', 'utils', 'helper.js'));
  });

  it('should reject "../secret" (path traversal)', () => {
    expect(() => safePath(PROJECT_ROOT, '../secret')).toThrow('Path keluar dari project root');
  });

  it('should reject "../../etc/passwd" (path traversal)', () => {
    expect(() => safePath(PROJECT_ROOT, '../../etc/passwd')).toThrow('Path keluar dari project root');
  });

  it('should reject absolute path outside root', () => {
    expect(() => safePath(PROJECT_ROOT, '/etc/passwd')).toThrow('Path keluar dari project root');
  });

  it('should reject "..\\\\secret" (Windows path traversal)', () => {
    expect(() => safePath(PROJECT_ROOT, '..\\secret')).toThrow('Path keluar dari project root');
  });

  it('should accept empty/undefined path as root', () => {
    const result = safePath(PROJECT_ROOT, '');
    expect(result).toBe(PROJECT_ROOT);
  });

  it('should accept undefined path as root', () => {
    const result = safePath(PROJECT_ROOT, undefined);
    expect(result).toBe(PROJECT_ROOT);
  });
});

describe('isBlockedFile', () => {
  it('should block .env', () => {
    expect(isBlockedFile('.env')).toBe(true);
  });

  it('should block .env.production', () => {
    expect(isBlockedFile('.env.production')).toBe(true);
  });

  it('should block .env.local', () => {
    expect(isBlockedFile('.env.local')).toBe(true);
  });

  it('should block server.pem', () => {
    expect(isBlockedFile('server.pem')).toBe(true);
  });

  it('should block private.key', () => {
    expect(isBlockedFile('private.key')).toBe(true);
  });

  it('should block id_rsa', () => {
    expect(isBlockedFile('id_rsa')).toBe(true);
  });

  it('should block id_ed25519', () => {
    expect(isBlockedFile('id_ed25519')).toBe(true);
  });

  it('should block files in node_modules', () => {
    expect(isBlockedFile('node_modules/express/index.js')).toBe(true);
  });

  it('should block files in .git', () => {
    expect(isBlockedFile('.git/config')).toBe(true);
  });

  it('should allow normal files', () => {
    expect(isBlockedFile('index.js')).toBe(false);
  });

  it('should allow src/app.js', () => {
    expect(isBlockedFile('src/app.js')).toBe(false);
  });

  it('should allow package.json', () => {
    expect(isBlockedFile('package.json')).toBe(false);
  });
});

describe('validatePath', () => {
  it('should reject .env via validatePath', () => {
    expect(() => validatePath(PROJECT_ROOT, '.env')).toThrow('Akses ke file ini tidak diizinkan');
  });

  it('should reject node_modules path via validatePath', () => {
    expect(() => validatePath(PROJECT_ROOT, 'node_modules/pkg/index.js')).toThrow('Akses ke file ini tidak diizinkan');
  });

  it('should allow valid path via validatePath', () => {
    const result = validatePath(PROJECT_ROOT, 'src/index.js');
    expect(result).toBe(path.join(PROJECT_ROOT, 'src', 'index.js'));
  });
});
