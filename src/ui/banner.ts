import figlet from 'figlet';
import chalk from 'chalk';
import { newLine } from './cli-output';

// Soft coral - easy on eyes
const primaryColor = chalk.hex('#FF6B6B');

export function showBanner(): void {
  const banner = figlet.textSync('Monogen', {
    font: 'Standard',
    horizontalLayout: 'default',
    verticalLayout: 'default',
  });

  console.log(primaryColor.bold(banner));
  console.log(chalk.gray(' ⚡ Monorepo Generator · Nest.js + Next.js ⚡'));
  newLine();
}

export function showVersion(): void {
  console.log(primaryColor.bold('Monogen') + chalk.gray(' v1.0.0'));
}
