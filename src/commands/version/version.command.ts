import { Command, CommandRunner, Option } from 'nest-commander';
import { showVersion } from '../../ui';

@Command({
  name: 'version',
  description: 'Display the CLI version',
  options: { isDefault: false },
})
export class VersionCommand extends CommandRunner {
  async run(): Promise<void> {
    showVersion();
  }
}
