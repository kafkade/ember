import { Command, Flags } from '@oclif/core';
import { setApiKey, type AIProviderName } from '@ember-mail/core';
import { createInterface } from 'node:readline';

export default class ConfigSetKey extends Command {
  static override description =
    'Securely store an AI provider API key in the OS keychain';

  static override flags = {
    provider: Flags.string({
      char: 'p',
      description: 'AI provider name',
      required: true,
      options: ['openai', 'anthropic'],
    }),
  };

  static override examples = [
    '<%= config.bin %> config set-key --provider openai',
    '<%= config.bin %> config set-key -p anthropic',
  ];

  async run(): Promise<void> {
    const { flags } = await this.parse(ConfigSetKey);
    const provider = flags.provider as AIProviderName;

    this.log(`🔑 Enter API key for ${provider}:`);

    let apiKey: string;
    try {
      apiKey = await this.readSecret();
    } catch {
      this.error('No input received. Run this command in an interactive terminal.');
    }

    if (!apiKey || apiKey.trim().length === 0) {
      this.error('No API key provided.');
    }

    try {
      await setApiKey(provider, apiKey.trim());
      this.log(`✅ API key for ${provider} stored securely in OS keychain.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error';
      this.error(`Failed to store API key: ${message}`);
    }
  }

  /** Read a line from stdin without echoing (best-effort) */
  private readSecret(): Promise<string> {
    return new Promise((resolve, reject) => {
      const rl = createInterface({
        input: process.stdin,
        output: process.stdout,
        terminal: false,
      });
      let resolved = false;
      rl.on('line', (line) => {
        resolved = true;
        rl.close();
        resolve(line);
      });
      rl.on('close', () => {
        if (!resolved) {
          reject(new Error('stdin closed before a line was read'));
        }
      });
    });
  }
}
