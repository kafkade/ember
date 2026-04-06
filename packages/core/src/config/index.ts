import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import {
  type EmberConfig,
  DEFAULT_CONFIG,
  EMBER_DIR_NAME,
  CONFIG_FILE_NAME,
} from '../types/index.js';

/** Resolve the Ember config directory path (~/.ember) */
export function getEmberDir(): string {
  return join(homedir(), EMBER_DIR_NAME);
}

/** Resolve the full config file path */
export function getConfigPath(): string {
  return join(getEmberDir(), CONFIG_FILE_NAME);
}

/** Ensure ~/.ember directory exists */
export async function ensureEmberDir(): Promise<string> {
  const dir = getEmberDir();
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }
  return dir;
}

/** Read config from disk, returning defaults if file doesn't exist */
export async function readConfig(): Promise<EmberConfig> {
  const configPath = getConfigPath();
  if (!existsSync(configPath)) {
    return { ...DEFAULT_CONFIG, display: { ...DEFAULT_CONFIG.display } };
  }

  try {
    const raw = await readFile(configPath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<EmberConfig>;
    return mergeWithDefaults(parsed);
  } catch {
    return { ...DEFAULT_CONFIG, display: { ...DEFAULT_CONFIG.display } };
  }
}

/** Write config to disk, creating directory if needed */
export async function writeConfig(config: EmberConfig): Promise<void> {
  await ensureEmberDir();
  const configPath = getConfigPath();
  await writeFile(configPath, JSON.stringify(config, null, 2) + '\n', 'utf-8');
}

/** Update specific config values and persist */
export async function updateConfig(
  updates: Partial<EmberConfig>,
): Promise<EmberConfig> {
  const current = await readConfig();
  const merged: EmberConfig = {
    ...current,
    ...updates,
    display: {
      ...current.display,
      ...(updates.display ?? {}),
    },
  };
  await writeConfig(merged);
  return merged;
}

/**
 * Set a config value by dot-notation key.
 * Supported keys: activeAccount, defaultProvider, display.format, display.pageSize
 */
export async function setConfigValue(
  key: string,
  value: string,
): Promise<EmberConfig> {
  const config = await readConfig();

  switch (key) {
    case 'activeAccount':
      config.activeAccount = value || null;
      break;
    case 'defaultProvider':
      if (value !== 'openai' && value !== 'anthropic') {
        throw new Error(
          `Invalid provider "${value}". Must be "openai" or "anthropic".`,
        );
      }
      config.defaultProvider = value;
      break;
    case 'display.format':
      if (value !== 'table' && value !== 'json') {
        throw new Error(
          `Invalid format "${value}". Must be "table" or "json".`,
        );
      }
      config.display.format = value;
      break;
    case 'display.pageSize': {
      const n = parseInt(value, 10);
      if (isNaN(n) || n < 1 || n > 100) {
        throw new Error('pageSize must be a number between 1 and 100.');
      }
      config.display.pageSize = n;
      break;
    }
    default:
      throw new Error(
        `Unknown config key "${key}". Valid keys: activeAccount, defaultProvider, display.format, display.pageSize`,
      );
  }

  await writeConfig(config);
  return config;
}

/** Merge a partial config with defaults */
function mergeWithDefaults(partial: Partial<EmberConfig>): EmberConfig {
  return {
    activeAccount: partial.activeAccount ?? DEFAULT_CONFIG.activeAccount,
    defaultProvider: partial.defaultProvider ?? DEFAULT_CONFIG.defaultProvider,
    display: {
      format: partial.display?.format ?? DEFAULT_CONFIG.display.format,
      pageSize: partial.display?.pageSize ?? DEFAULT_CONFIG.display.pageSize,
    },
  };
}
