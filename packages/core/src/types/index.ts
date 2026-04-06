/** Supported AI provider identifiers */
export type AIProviderName = 'openai' | 'anthropic';

/** Display format for CLI output */
export type DisplayFormat = 'table' | 'json';

/** Persisted configuration stored at ~/.ember/config.json */
export interface EmberConfig {
  /** Currently active Microsoft account (email) */
  activeAccount: string | null;
  /** Default AI provider for classification */
  defaultProvider: AIProviderName | null;
  /** Display preferences */
  display: {
    format: DisplayFormat;
    /** Max emails shown by default in inbox */
    pageSize: number;
  };
}

/** Info about the authenticated Microsoft account */
export interface AccountInfo {
  /** User's email / UPN */
  email: string;
  /** Display name from Microsoft Graph */
  displayName: string;
  /** Azure AD home account ID */
  homeAccountId: string;
  /** Tenant ID */
  tenantId: string;
}

/** Result of an authentication attempt */
export interface AuthResult {
  /** OAuth2 access token for Graph API */
  accessToken: string;
  /** Token expiration date */
  expiresOn: Date;
  /** Account info from the token claims */
  account: AccountInfo;
  /** Granted scopes */
  scopes: string[];
}

/** Device code info passed to the caller during auth */
export interface DeviceCodeInfo {
  /** The code the user must enter at the verification URL */
  userCode: string;
  /** The URL the user must visit (e.g., https://microsoft.com/devicelogin) */
  verificationUri: string;
  /** Full human-readable message from MSAL (fallback) */
  message: string;
}

/** Default configuration values */
export const DEFAULT_CONFIG: EmberConfig = {
  activeAccount: null,
  defaultProvider: null,
  display: {
    format: 'table',
    pageSize: 20,
  },
};

/** Microsoft Graph permission scopes required by Ember */
export const GRAPH_SCOPES = [
  'Mail.Read',
  'Mail.ReadWrite',
  'User.Read',
];

/**
 * Azure AD app registration client ID — public client for device code flow.
 * Override via EMBER_MSAL_CLIENT_ID env var. The default is a placeholder
 * that must be replaced with a real Azure AD app registration before auth will work.
 */
export const MSAL_CLIENT_ID =
  process.env.EMBER_MSAL_CLIENT_ID ?? '37bb49c1-f2b3-455c-adf3-4ad196795de2';

/** Azure AD authority (common = multi-tenant) */
export const MSAL_AUTHORITY = 'https://login.microsoftonline.com/common';

/** Service name used in OS keychain */
export const KEYCHAIN_SERVICE = 'ember-cli';

/** Directory name for Ember config in user home */
export const EMBER_DIR_NAME = '.ember';

/** Config file name */
export const CONFIG_FILE_NAME = 'config.json';

/** MSAL token cache file name */
export const MSAL_CACHE_FILE_NAME = 'msal-cache.json';
