import boxen from 'boxen';
import chalk from 'chalk';
import { colors } from './cli-output';

const primaryColor = chalk.hex('#FF6B6B');

export function showProjectCreated(
  projectName: string,
  database: string,
  features: string[],
): void {
  const lines = [
    '',
    `${chalk.gray('Project:')}  ${colors.bold(projectName)}`,
    `${chalk.gray('Database:')} ${colors.bold(database)}`,
    '',
    chalk.gray('Features:'),
    ...features.map((f) => `  ${chalk.green('✓')} ${f}`),
    '',
    chalk.gray('─'.repeat(40)),
    '',
    `Open in your editor, see ${primaryColor('README.md')} and start building!`,
    '',
  ];

  console.log(
    boxen(lines.join('\n'), {
      title: primaryColor.bold(' ✨ Project Created '),
      titleAlignment: 'center',
      padding: 1,
      margin: { top: 1, bottom: 1 },
      borderStyle: 'round',
      borderColor: '#FF6B6B',
    }),
  );
}
