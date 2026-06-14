// Set test env sebelum import module yang membutuhkan config
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-yang-panjang-minimal-32-karakter-12345';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-yang-panjang-minimal-32-karakter-12345';
process.env.DB_PATH = './data/test-cmd.db';
process.env.PROJECTS_ROOT = './test-projects-cmd';
process.env.LOG_LEVEL = 'silent';

const { isValidCommand, getAllowedCommands, ALLOWED_COMMANDS } = require('../src/services/commandRunner');

describe('Command Runner Whitelist', () => {
  it('should accept "install" command', () => {
    expect(isValidCommand('install')).toBe(true);
  });

  it('should accept "build" command', () => {
    expect(isValidCommand('build')).toBe(true);
  });

  it('should reject "start" as command key (not in whitelist)', () => {
    expect(isValidCommand('start')).toBe(false);
  });

  it('should reject arbitrary command key', () => {
    expect(isValidCommand('rm -rf /')).toBe(false);
  });

  it('should reject empty command key', () => {
    expect(isValidCommand('')).toBe(false);
  });

  it('should reject undefined command key', () => {
    expect(isValidCommand(undefined)).toBe(false);
  });

  it('should reject null command key', () => {
    expect(isValidCommand(null)).toBe(false);
  });

  it('should reject command injection attempt', () => {
    expect(isValidCommand('install; rm -rf /')).toBe(false);
  });

  it('should reject command with shell metacharacters', () => {
    expect(isValidCommand('install && cat /etc/passwd')).toBe(false);
  });

  it('should list only allowed commands', () => {
    const commands = getAllowedCommands();
    expect(commands).toEqual(['install', 'build']);
  });

  it('should have correct bin for install', () => {
    expect(ALLOWED_COMMANDS.install.bin).toBe('npm');
    expect(ALLOWED_COMMANDS.install.args).toEqual(['install']);
  });

  it('should have correct bin for build', () => {
    expect(ALLOWED_COMMANDS.build.bin).toBe('npm');
    expect(ALLOWED_COMMANDS.build.args).toEqual(['run', 'build']);
  });

  it('should not expose shell: true in any command', () => {
    for (const [key, cmd] of Object.entries(ALLOWED_COMMANDS)) {
      expect(cmd.shell).toBeUndefined();
    }
  });
});
