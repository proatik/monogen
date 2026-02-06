import ora, { Ora } from 'ora';
import { colors } from './cli-output';

export function createSpinner(text: string): Ora {
  return ora({
    text,
    color: 'magenta',
    spinner: 'dots',
  });
}

export async function withSpinner<T>(
  text: string,
  fn: () => Promise<T>,
  successText?: string,
): Promise<T> {
  const spinner = createSpinner(text);
  spinner.start();

  try {
    const result = await fn();
    spinner.succeed(successText || text.replace(/\.\.\.?$/, ''));
    return result;
  } catch (err) {
    spinner.fail(colors.error(text.replace(/\.\.\.?$/, ' failed')));
    throw err;
  }
}

export function spinnerSuccess(spinner: Ora, text: string): void {
  spinner.succeed(text);
}

export function spinnerFail(spinner: Ora, text: string): void {
  spinner.fail(colors.error(text));
}
