#!/usr/bin/env node
import { CommandFactory } from 'nest-commander';
import { CliModule } from './cli.module';
import chalk from 'chalk';

const cancelMessages = [
  'No worries, come back anytime!',
  'Caught you leaving! See you soon.',
  'Changed your mind? No problem!',
  'Taking a break? Good idea!',
  'Goodbye! Happy coding!',
];

function getRandomMessage(messages: string[]): string {
  return messages[Math.floor(Math.random() * messages.length)];
}

function handleInterrupt() {
  // Clear the line to remove any partial output
  process.stdout.write('\r\x1b[K');
  console.log();
  console.log(chalk.hex('#FF6B6B')(getRandomMessage(cancelMessages)));
  console.log();
  process.exit(0);
}

// Suppress the default error output for SIGINT
process.on('SIGINT', () => {
  handleInterrupt();
});

process.on('SIGTERM', () => {
  handleInterrupt();
});

// Catch all unhandled errors
process.on('unhandledRejection', (reason: unknown) => {
  if (reason instanceof Error) {
    if (reason.name === 'ExitPromptError' || reason.message.includes('force closed')) {
      handleInterrupt();
      return;
    }
  }
  console.error(chalk.red('Error:'), reason);
  process.exit(1);
});

process.on('uncaughtException', (error: Error) => {
  if (error.name === 'ExitPromptError' || error.message.includes('force closed')) {
    handleInterrupt();
    return;
  }
  console.error(chalk.red('Error:'), error.message);
  process.exit(1);
});

async function bootstrap() {
  try {
    await CommandFactory.run(CliModule, {
      logger: ['error'],
      errorHandler: (err) => {
        if (err.name === 'ExitPromptError' || err.message?.includes('force closed')) {
          handleInterrupt();
          return;
        }
        console.error(chalk.red('Error:'), err.message);
        process.exit(1);
      },
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.name === 'ExitPromptError' || error.message.includes('force closed')) {
        handleInterrupt();
        return;
      }
    }
    console.error(chalk.red('Error:'), error);
    process.exit(1);
  }
}

bootstrap();
