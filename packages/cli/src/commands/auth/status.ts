import { Command } from '@oclif/core';
import { getCachedAccount, acquireTokenSilent, readConfig } from '@ember-mail/core';

export default class AuthStatus extends Command {
  static override description =
    'Show current authentication status and account info';

  static override examples = [
    '<%= config.bin %> auth status',
  ];

  async run(): Promise<void> {
    const config = await readConfig();
    const account = await getCachedAccount();

    if (!account) {
      this.log('❌ Not signed in.');
      this.log('   Run `ember auth login` to authenticate.');
      return;
    }

    this.log(`📧 Account:  ${account.displayName} (${account.email})`);
    this.log(`🏢 Tenant:   ${account.tenantId}`);

    if (config.activeAccount && config.activeAccount !== account.email) {
      this.warn(
        `Config references "${config.activeAccount}" but cached account is "${account.email}".`,
      );
    }

    const tokenResult = await acquireTokenSilent();
    if (tokenResult) {
      this.log(`🔑 Token:    Valid (expires ${tokenResult.expiresOn.toLocaleString()})`);
      this.log(`📋 Scopes:   ${tokenResult.scopes.join(', ')}`);
    } else {
      this.log('⚠️  Token:    Expired or unavailable. Run `ember auth login` to re-authenticate.');
    }
  }
}
