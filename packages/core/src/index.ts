// @ember-mail/core — shared library

// Types and constants
export {
  type EmberConfig,
  type AccountInfo,
  type AuthResult,
  type AIProviderName,
  type DisplayFormat,
  type DeviceCodeInfo,
  DEFAULT_CONFIG,
  GRAPH_SCOPES,
  MSAL_CLIENT_ID,
  MSAL_AUTHORITY,
  KEYCHAIN_SERVICE,
} from './types/index.js';

// Config management
export {
  readConfig,
  writeConfig,
  updateConfig,
  setConfigValue,
  getEmberDir,
  getConfigPath,
  ensureEmberDir,
} from './config/index.js';

// Keychain (API key storage)
export {
  setApiKey,
  getApiKey,
  deleteApiKey,
  listStoredProviders,
} from './config/keychain.js';

// Auth (Microsoft identity)
export {
  loginWithDeviceCode,
  acquireTokenSilent,
  getCachedAccount,
  logout,
} from './auth/index.js';
