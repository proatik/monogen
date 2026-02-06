import { select, checkbox, confirm, input } from '@inquirer/prompts';
import chalk from 'chalk';

// Soft coral - easy on eyes
const primaryColor = chalk.hex('#FF6B6B');

const cancelMessages = [
  'No worries, come back anytime!',
  'Changed your mind? No problem!',
  'Goodbye! Happy coding!',
];

function getRandomMessage(): string {
  return cancelMessages[Math.floor(Math.random() * cancelMessages.length)];
}

function handleCancel(): never {
  process.stdout.write('\r\x1b[K'); // Clear line
  console.log();
  console.log(primaryColor(getRandomMessage()));
  console.log();
  process.exit(0);
}

export interface SelectOption<T> {
  name: string;
  value: T;
  description?: string;
  disabled?: boolean | string;
}

export async function selectPrompt<T>(
  message: string,
  choices: SelectOption<T>[],
): Promise<T> {
  try {
    return await select({
      message: chalk.white.bold(message),
      choices: choices.map((choice) => ({
        name: choice.name,
        value: choice.value,
        description: choice.description ? chalk.gray(choice.description) : undefined,
        disabled: choice.disabled,
      })),
      loop: false,
      theme: {
        prefix: primaryColor('?'),
        style: {
          highlight: (text: string) => primaryColor(text),
          answer: (text: string) => chalk.green(text),
        },
      },
    });
  } catch (error) {
    handleCancel();
  }
}

export async function checkboxPrompt<T>(
  message: string,
  choices: SelectOption<T>[],
): Promise<T[]> {
  try {
    const selected = await checkbox({
      message: chalk.white.bold(message),
      choices: choices.map((choice) => ({
        name: choice.description
          ? `${choice.name} ${chalk.gray(`- ${choice.description}`)}`
          : choice.name,
        value: choice.value,
        short: '',
        disabled: choice.disabled,
      })),
      loop: false,
      theme: {
        prefix: primaryColor('?'),
        style: {
          highlight: (text: string) => primaryColor(text),
          answer: () => '',
        },
      },
    });

    // Show selected items as a nice list
    if (selected.length > 0) {
      const selectedNames = choices
        .filter((c) => selected.includes(c.value))
        .map((c) => c.name);

      console.log(chalk.green(`  Selected ${selected.length} features:`));
      selectedNames.forEach((name) => {
        console.log(chalk.green(`    ✓ ${name}`));
      });
    } else {
      console.log(chalk.yellow('  No features selected'));
    }

    return selected;
  } catch (error) {
    handleCancel();
  }
}

export async function confirmPrompt(message: string, defaultValue = false): Promise<boolean> {
  try {
    return await confirm({
      message: chalk.white.bold(message) + chalk.gray(' (y/n)'),
      default: defaultValue,
      transformer: (value: boolean) => (value ? 'yes' : 'no'),
      theme: {
        prefix: primaryColor('?'),
        style: {
          answer: (text: string) => chalk.green(text),
          defaultAnswer: () => '',
        },
      },
    });
  } catch (error) {
    handleCancel();
  }
}

export async function inputPrompt(message: string, defaultValue?: string): Promise<string> {
  try {
    return await input({
      message: chalk.white.bold(message),
      default: defaultValue,
      theme: {
        prefix: primaryColor('?'),
        style: {
          answer: (text: string) => chalk.green(text),
        },
      },
    });
  } catch (error) {
    handleCancel();
  }
}
