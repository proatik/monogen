import chalk from 'chalk';

// Soft coral - easy on eyes
const primaryColor = chalk.hex('#FF6B6B');

export const colors = {
  primary: primaryColor.bold,
  secondary: chalk.gray,
  success: chalk.green.bold,
  warning: chalk.yellow.bold,
  error: chalk.red.bold,
  info: primaryColor,
  muted: chalk.gray,
  bold: chalk.white.bold,
  dim: chalk.gray,
  highlight: primaryColor,
  accent: chalk.white,
};

export function success(message: string): void {
  console.log(colors.success('✓ ') + chalk.white(message));
}

export function error(message: string): void {
  console.log(colors.error('✗ ') + chalk.white(message));
}

export function warning(message: string): void {
  console.log(colors.warning('⚠ ') + chalk.white(message));
}

export function info(message: string): void {
  console.log(colors.info('ℹ ') + chalk.white(message));
}

export function log(message: string): void {
  console.log(message);
}

export function newLine(): void {
  console.log();
}

export function highlight(text: string): string {
  return colors.highlight(text);
}

export function dim(text: string): string {
  return colors.dim(text);
}

export function bold(text: string): string {
  return colors.bold(text);
}
