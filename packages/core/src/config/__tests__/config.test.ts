import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFile, rm, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  readConfig,
  writeConfig,
  updateConfig,
  setConfigValue,
  getEmberDir,
} from '../index.js';
import { DEFAULT_CONFIG, type EmberConfig } from '../../types/index.js';

/**
 * Override the home directory for tests so we never touch the real ~/.ember.
 * getEmberDir() uses os.homedir() which reads HOME / USERPROFILE.
 */
let testHome: string;
let origHome: string | undefined;
let origUserProfile: string | undefined;

beforeEach(async () => {
  origHome = process.env.HOME;
  origUserProfile = process.env.USERPROFILE;

  testHome = join(tmpdir(), `ember-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  await mkdir(testHome, { recursive: true });

  process.env.HOME = testHome;
  process.env.USERPROFILE = testHome;
});

afterEach(async () => {
  process.env.HOME = origHome;
  process.env.USERPROFILE = origUserProfile;
  await rm(testHome, { recursive: true, force: true });
});

describe('readConfig', () => {
  it('returns defaults when no config file exists', async () => {
    const config = await readConfig();
    expect(config).toEqual(DEFAULT_CONFIG);
  });

  it('returns a deep copy, not the DEFAULT_CONFIG reference', async () => {
    const a = await readConfig();
    const b = await readConfig();
    a.display.pageSize = 999;
    expect(b.display.pageSize).toBe(DEFAULT_CONFIG.display.pageSize);
  });

  it('reads persisted config from disk', async () => {
    const custom: EmberConfig = {
      activeAccount: 'test@example.com',
      defaultProvider: 'openai',
      display: { format: 'json', pageSize: 50 },
    };
    await writeConfig(custom);
    const loaded = await readConfig();
    expect(loaded).toEqual(custom);
  });

  it('merges partial config with defaults', async () => {
    const emberDir = getEmberDir();
    await mkdir(emberDir, { recursive: true });
    const configPath = join(emberDir, 'config.json');
    // Write partial — missing display.pageSize
    const partial = JSON.stringify({ activeAccount: 'a@b.com', display: { format: 'json' } });
    const { writeFile } = await import('node:fs/promises');
    await writeFile(configPath, partial, 'utf-8');

    const config = await readConfig();
    expect(config.activeAccount).toBe('a@b.com');
    expect(config.display.format).toBe('json');
    expect(config.display.pageSize).toBe(DEFAULT_CONFIG.display.pageSize);
    expect(config.defaultProvider).toBeNull();
  });

  it('returns defaults on corrupted JSON', async () => {
    const emberDir = getEmberDir();
    await mkdir(emberDir, { recursive: true });
    const { writeFile } = await import('node:fs/promises');
    await writeFile(join(emberDir, 'config.json'), '{{not json', 'utf-8');

    const config = await readConfig();
    expect(config).toEqual(DEFAULT_CONFIG);
  });
});

describe('writeConfig', () => {
  it('creates ~/.ember directory and config.json', async () => {
    const config: EmberConfig = { ...DEFAULT_CONFIG, activeAccount: 'x@y.com' };
    await writeConfig(config);

    const emberDir = getEmberDir();
    expect(existsSync(emberDir)).toBe(true);

    const raw = await readFile(join(emberDir, 'config.json'), 'utf-8');
    const parsed = JSON.parse(raw);
    expect(parsed.activeAccount).toBe('x@y.com');
  });
});

describe('updateConfig', () => {
  it('merges updates into existing config', async () => {
    await writeConfig({
      activeAccount: 'old@test.com',
      defaultProvider: null,
      display: { format: 'table', pageSize: 20 },
    });

    const result = await updateConfig({ defaultProvider: 'anthropic' });
    expect(result.activeAccount).toBe('old@test.com');
    expect(result.defaultProvider).toBe('anthropic');
    expect(result.display.pageSize).toBe(20);
  });

  it('preserves display sub-fields when updating other fields', async () => {
    await writeConfig({
      activeAccount: null,
      defaultProvider: null,
      display: { format: 'json', pageSize: 50 },
    });

    const result = await updateConfig({ activeAccount: 'new@test.com' });
    expect(result.display.format).toBe('json');
    expect(result.display.pageSize).toBe(50);
  });
});

describe('setConfigValue', () => {
  it('sets defaultProvider', async () => {
    const config = await setConfigValue('defaultProvider', 'openai');
    expect(config.defaultProvider).toBe('openai');
  });

  it('rejects invalid provider', async () => {
    await expect(setConfigValue('defaultProvider', 'gemini')).rejects.toThrow(
      /Invalid provider/,
    );
  });

  it('sets display.format', async () => {
    const config = await setConfigValue('display.format', 'json');
    expect(config.display.format).toBe('json');
  });

  it('rejects invalid format', async () => {
    await expect(setConfigValue('display.format', 'yaml')).rejects.toThrow(
      /Invalid format/,
    );
  });

  it('sets display.pageSize', async () => {
    const config = await setConfigValue('display.pageSize', '42');
    expect(config.display.pageSize).toBe(42);
  });

  it('rejects out-of-range pageSize', async () => {
    await expect(setConfigValue('display.pageSize', '0')).rejects.toThrow();
    await expect(setConfigValue('display.pageSize', '101')).rejects.toThrow();
    await expect(setConfigValue('display.pageSize', 'abc')).rejects.toThrow();
  });

  it('rejects unknown keys', async () => {
    await expect(setConfigValue('foo.bar', 'baz')).rejects.toThrow(
      /Unknown config key/,
    );
  });

  it('persists to disk after set', async () => {
    await setConfigValue('defaultProvider', 'anthropic');
    const reloaded = await readConfig();
    expect(reloaded.defaultProvider).toBe('anthropic');
  });
});
