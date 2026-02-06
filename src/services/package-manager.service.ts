import { Injectable } from '@nestjs/common';
import { execa } from 'execa';

@Injectable()
export class PackageManagerService {
  async install(cwd: string): Promise<void> {
    await execa('bun', ['install'], {
      cwd,
      stdio: 'pipe',
    });
  }

  async initGit(cwd: string): Promise<void> {
    await execa('git', ['init'], {
      cwd,
      stdio: 'pipe',
    });

    await execa('git', ['add', '.'], {
      cwd,
      stdio: 'pipe',
    });

    await execa('git', ['commit', '-m', 'chore: initialize project with monogen'], {
      cwd,
      stdio: 'pipe',
    });
  }

  async runCommand(cwd: string, command: string, args: string[] = []): Promise<void> {
    await execa(command, args, {
      cwd,
      stdio: 'pipe',
    });
  }
}
