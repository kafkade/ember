import { Args, Command } from '@oclif/core';
import { setConfigValue } from '@ember-mail/core';

export default class ConfigSet extends Command {
  static override description = 'Set a configuration value';

  static override args = {
    key: Args.string({
      description:
        'Config key (activeAccount, defaultProvider, display.format, display.pageSize)',
      required: true,
    }),
    value: Args.string({
      description: 'Value to set',
      required: true,
    }),
  };

  static override examples = [
    '<%= config.bin %> config set defaultProvider openai',
    '<%= config.bin %> config set display.format json',
    '<%= config.bin %> config set display.pageSize 50',
  ];

  async run(): Promise<void> {
    const { args } = await this.parse(ConfigSet);

    try {
      await setConfigValue(args.key, args.value);
      this.log(`✅ Set ${args.key} = ${args.value}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error';
      this.error(message);
    }
  }
}
