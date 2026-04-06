import { Command } from '@oclif/core';
import { logout, updateConfig, getCachedAccount } from '@ember-mail/core';

export default class AuthLogout extends Command {
  static override description = 'Sign out and clear cached tokens';

  static override examples = [
    '<%= config.bin %> auth logout',
  ];

  async run(): Promise<void> {
    const account = await getCachedAccount();

    if (!account) {
      this.log('ℹ️  No active session found. Already signed out.');
      return;
    }

    await logout();
    await updateConfig({ activeAccount: null });

    this.log(`👋 Signed out from ${account.email}`);
  }
}
