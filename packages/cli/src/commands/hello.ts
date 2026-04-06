import {Command, Flags} from '@oclif/core';

export default class Hello extends Command {
  static override description = 'Say hello to verify Ember CLI is working';

  static override flags = {
    name: Flags.string({char: 'n', description: 'name to greet', default: 'world'}),
  };

  async run(): Promise<void> {
    const {flags} = await this.parse(Hello);
    this.log(`🔥 Hello, ${flags.name}! Ember CLI is working.`);
  }
}
