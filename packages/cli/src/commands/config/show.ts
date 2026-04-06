import { Command } from '@oclif/core';
import { readConfig, listStoredProviders } from '@ember-mail/core';

export default class ConfigShow extends Command {
  static override description =
    'Display current Ember configuration (secrets are masked)';

  static override examples = [
    '<%= config.bin %> config show',
  ];

  async run(): Promise<void> {
    const config = await readConfig();

    this.log('⚙️  Ember Configuration\n');
    this.log(`  Active account:    ${config.activeAccount ?? '(none)'}`);
    this.log(`  Default provider:  ${config.defaultProvider ?? '(none)'}`);
    this.log(`  Display format:    ${config.display.format}`);
    this.log(`  Page size:         ${config.display.pageSize}`);

    try {
      const providers = await listStoredProviders();
      if (providers.length > 0) {
        this.log(`\n🔑 Stored API keys:  ${providers.map((p) => `${p} (••••••)`).join(', ')}`);
      } else {
        this.log(
          '\n🔑 No API keys stored. Use `ember config set-key --provider <name>` to add one.',
        );
      }
    } catch {
      this.log(
        '\n⚠️  Could not access OS keychain. API key status unavailable.',
      );
    }
  }
}
