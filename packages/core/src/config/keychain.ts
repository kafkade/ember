import keytar from 'keytar';
import { type AIProviderName, KEYCHAIN_SERVICE } from '../types/index.js';

/** Build the keychain account name for a given provider */
function accountKey(provider: AIProviderName): string {
  return `api-key:${provider}`;
}

/** Store an API key in the OS keychain */
export async function setApiKey(
  provider: AIProviderName,
  apiKey: string,
): Promise<void> {
  await keytar.setPassword(KEYCHAIN_SERVICE, accountKey(provider), apiKey);
}

/** Retrieve an API key from the OS keychain */
export async function getApiKey(
  provider: AIProviderName,
): Promise<string | null> {
  return keytar.getPassword(KEYCHAIN_SERVICE, accountKey(provider));
}

/** Delete an API key from the OS keychain */
export async function deleteApiKey(
  provider: AIProviderName,
): Promise<boolean> {
  return keytar.deletePassword(KEYCHAIN_SERVICE, accountKey(provider));
}

/** List all stored provider keys (returns provider names, not the keys) */
export async function listStoredProviders(): Promise<AIProviderName[]> {
  const credentials = await keytar.findCredentials(KEYCHAIN_SERVICE);
  return credentials
    .map((c) => c.account.replace('api-key:', ''))
    .filter((name): name is AIProviderName =>
      name === 'openai' || name === 'anthropic',
    );
}
