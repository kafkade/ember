import {
  PublicClientApplication,
  type DeviceCodeRequest,
  type AuthenticationResult,
  type AccountInfo as MsalAccountInfo,
  LogLevel,
} from '@azure/msal-node';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  type AuthResult,
  type AccountInfo,
  type DeviceCodeInfo,
  GRAPH_SCOPES,
  MSAL_CLIENT_ID,
  MSAL_AUTHORITY,
  MSAL_CACHE_FILE_NAME,
} from '../types/index.js';
import { ensureEmberDir, getEmberDir } from '../config/index.js';

let _pca: PublicClientApplication | null = null;

/** Get the MSAL token cache file path (uses same home dir as config) */
function getCacheFilePath(): string {
  return join(getEmberDir(), MSAL_CACHE_FILE_NAME);
}

/** Load serialized cache from disk into MSAL */
async function loadCache(pca: PublicClientApplication): Promise<void> {
  const cachePath = getCacheFilePath();
  if (existsSync(cachePath)) {
    const cacheData = await readFile(cachePath, 'utf-8');
    pca.getTokenCache().deserialize(cacheData);
  }
}

/**
 * Persist MSAL cache to disk.
 * Uses write-to-temp + atomic rename to avoid corruption from concurrent processes.
 */
async function saveCache(pca: PublicClientApplication): Promise<void> {
  await ensureEmberDir();
  const cachePath = getCacheFilePath();
  const tmpPath = `${cachePath}.${process.pid}-${Date.now()}.tmp`;
  const cacheData = pca.getTokenCache().serialize();
  await writeFile(tmpPath, cacheData, 'utf-8');
  await rename(tmpPath, cachePath);
}

/** Get or create the MSAL PublicClientApplication singleton */
async function getPca(): Promise<PublicClientApplication> {
  if (!_pca) {
    _pca = new PublicClientApplication({
      auth: {
        clientId: MSAL_CLIENT_ID,
        authority: MSAL_AUTHORITY,
      },
      system: {
        loggerOptions: {
          logLevel: LogLevel.Warning,
          loggerCallback: () => {},
        },
      },
    });
    await loadCache(_pca);
  }
  return _pca;
}

/** Convert MSAL AccountInfo to our AccountInfo type */
function toAccountInfo(msalAccount: MsalAccountInfo): AccountInfo {
  return {
    email: msalAccount.username,
    displayName: msalAccount.name ?? msalAccount.username,
    homeAccountId: msalAccount.homeAccountId,
    tenantId: msalAccount.tenantId,
  };
}

/** Convert MSAL AuthenticationResult to our AuthResult type */
function toAuthResult(result: AuthenticationResult): AuthResult {
  if (!result.account) {
    throw new Error('Authentication succeeded but no account info was returned.');
  }
  return {
    accessToken: result.accessToken,
    expiresOn: result.expiresOn ?? new Date(Date.now() + 3600 * 1000),
    account: toAccountInfo(result.account),
    scopes: result.scopes,
  };
}

/**
 * Authenticate via device code flow.
 * Calls `onDeviceCode` with structured info (code, URL, message).
 */
export async function loginWithDeviceCode(
  onDeviceCode: (info: DeviceCodeInfo) => void,
): Promise<AuthResult> {
  const pca = await getPca();

  const request: DeviceCodeRequest = {
    scopes: GRAPH_SCOPES,
    deviceCodeCallback: (response) => {
      onDeviceCode({
        userCode: response.userCode,
        verificationUri: response.verificationUri,
        message: response.message,
      });
    },
  };

  const result = await pca.acquireTokenByDeviceCode(request);
  if (!result) {
    throw new Error('Device code authentication returned no result.');
  }

  await saveCache(pca);
  return toAuthResult(result);
}

/**
 * Silently acquire a token using the cached account.
 * Returns null if no cached account or silent acquisition fails.
 */
export async function acquireTokenSilent(): Promise<AuthResult | null> {
  const pca = await getPca();
  const accounts = await pca.getTokenCache().getAllAccounts();

  if (accounts.length === 0) {
    return null;
  }

  const account = accounts[0];
  try {
    const result = await pca.acquireTokenSilent({
      scopes: GRAPH_SCOPES,
      account,
    });
    if (!result) return null;
    await saveCache(pca);
    return toAuthResult(result);
  } catch {
    // InteractionRequiredAuthError means re-login is needed — expected, not a crash.
    // Other errors (network, config) are surfaced via the returned null;
    // callers decide how to present this to users.
    return null;
  }
}

/** Get the currently cached account info without acquiring a new token */
export async function getCachedAccount(): Promise<AccountInfo | null> {
  const pca = await getPca();
  const accounts = await pca.getTokenCache().getAllAccounts();
  if (accounts.length === 0) return null;
  return toAccountInfo(accounts[0]);
}

/** Clear all cached tokens and accounts */
export async function logout(): Promise<void> {
  const pca = await getPca();
  const accounts = await pca.getTokenCache().getAllAccounts();

  for (const account of accounts) {
    await pca.getTokenCache().removeAccount(account);
  }

  await saveCache(pca);
}

/** Reset the singleton for testing */
export function _resetPca(): void {
  _pca = null;
}
