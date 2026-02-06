// All packages use 'latest' to ensure generated projects always get the newest versions
// When bun install runs, it will resolve to the actual latest version at that time

export const PACKAGE_VERSIONS: Record<string, string> = {
  // NestJS
  '@nestjs/common': 'latest',
  '@nestjs/core': 'latest',
  '@nestjs/platform-fastify': 'latest',
  '@nestjs/config': 'latest',
  '@nestjs/jwt': 'latest',
  '@nestjs/passport': 'latest',
  '@nestjs/typeorm': 'latest',
  '@nestjs/mongoose': 'latest',
  '@nestjs/bullmq': 'latest',
  '@nestjs/terminus': 'latest',
  '@nestjs/throttler': 'latest',
  '@nestjs/cli': 'latest',
  '@nestjs/schematics': 'latest',
  '@nestjs/testing': 'latest',

  // Fastify
  '@fastify/cookie': 'latest',
  '@fastify/cors': 'latest',
  '@fastify/helmet': 'latest',
  '@fastify/multipart': 'latest',
  '@fastify/static': 'latest',
  fastify: 'latest',

  // Database
  typeorm: 'latest',
  pg: 'latest',
  mongoose: 'latest',

  // Validation
  zod: 'latest',
  'nestjs-zod': 'latest',

  // Auth
  passport: 'latest',
  'passport-jwt': 'latest',
  'passport-local': 'latest',
  bcrypt: 'latest',
  speakeasy: 'latest',
  qrcode: 'latest',

  // Redis & Queue
  ioredis: 'latest',
  bullmq: 'latest',

  // Email
  nodemailer: 'latest',
  handlebars: 'latest',

  // Documentation
  '@scalar/nestjs-api-reference': 'latest',

  // Utilities
  'reflect-metadata': 'latest',
  rxjs: 'latest',
  dayjs: 'latest',
  'class-transformer': 'latest',
  'class-validator': 'latest',
  uuid: 'latest',

  // Dev dependencies
  typescript: 'latest',
  '@types/node': 'latest',
  '@types/bcrypt': 'latest',
  '@types/passport-jwt': 'latest',
  '@types/passport-local': 'latest',
  '@types/nodemailer': 'latest',
  '@types/speakeasy': 'latest',
  '@types/qrcode': 'latest',
  '@swc/core': 'latest',
  '@swc/cli': 'latest',

  // Testing
  jest: 'latest',
  'ts-jest': 'latest',
  '@types/jest': 'latest',
  supertest: 'latest',
  '@types/supertest': 'latest',

  // ESLint & Prettier
  eslint: 'latest',
  prettier: 'latest',
  '@typescript-eslint/eslint-plugin': 'latest',
  '@typescript-eslint/parser': 'latest',
  'eslint-config-prettier': 'latest',
  'eslint-plugin-prettier': 'latest',

  // Build tools
  tsup: 'latest',
  turbo: 'latest',

  // Next.js
  next: 'latest',
  react: 'latest',
  'react-dom': 'latest',
  '@types/react': 'latest',
  '@types/react-dom': 'latest',
  tailwindcss: 'latest',
  '@tailwindcss/postcss': 'latest',
  postcss: 'latest',
  autoprefixer: 'latest',
  'tailwind-merge': 'latest',
  'class-variance-authority': 'latest',
  clsx: 'latest',
  'lucide-react': 'latest',
  '@radix-ui/react-slot': 'latest',
};

export function getPackageVersion(packageName: string): string {
  return PACKAGE_VERSIONS[packageName] || 'latest';
}
