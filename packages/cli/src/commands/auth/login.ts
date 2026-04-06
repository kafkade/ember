import { Command } from '@oclif/core';
import { loginWithDeviceCode, updateConfig } from '@ember-mail/core';
import { exec } from 'node:child_process';
import { createInterface } from 'node:readline';

export default class AuthLogin extends Command {
  static override description =
    'Authenticate with Microsoft 365 using device code flow';

  static override examples = [
    '<%= config.bin %> auth login',
  ];

  async run(): Promise<void> {
    this.log('🔐 Starting Microsoft 365 authentication...\n');

    try {
      const result = await loginWithDeviceCode((info) => {
        this.log(`  Your code: ${info.userCode}\n`);
        this.log(`  Press Enter to open ${info.verificationUri} and copy the code to your clipboard.`);
        this.log('  Or open the link manually and enter the code.\n');

        this.waitForEnterThenOpen(info.verificationUri, info.userCode);
      });

      await updateConfig({ activeAccount: result.account.email });

      this.log(`\n✅ Signed in as ${result.account.displayName} (${result.account.email})`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error';
      this.error(`Authentication failed: ${message}`);
    }
  }

  /** Wait for Enter, then copy code to clipboard and open browser */
  private waitForEnterThenOpen(url: string, code: string): void {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    rl.once('line', () => {
      rl.close();
      this.copyToClipboard(code);
      this.openUrl(url);
    });
  }

  private copyToClipboard(text: string): void {
    const platform = process.platform;
    let cmd: string;
    if (platform === 'win32') {
      cmd = `echo|set /p="${text}" | clip`;
    } else if (platform === 'darwin') {
      cmd = `printf '%s' '${text}' | pbcopy`;
    } else {
      cmd = `printf '%s' '${text}' | xclip -selection clipboard 2>/dev/null || printf '%s' '${text}' | xsel --clipboard 2>/dev/null`;
    }
    exec(cmd, () => {});
  }

  private openUrl(url: string): void {
    const platform = process.platform;
    let cmd: string;
    if (platform === 'win32') {
      cmd = `start "" "${url}"`;
    } else if (platform === 'darwin') {
      cmd = `open "${url}"`;
    } else {
      cmd = `xdg-open "${url}"`;
    }
    exec(cmd, () => {});
  }
}
