import { Injectable } from '@nestjs/common';
import { execa } from 'execa';

@Injectable()
export class VersionResolverService {
  private versionCache: Map<string, string> = new Map();

  async resolveVersion(packageName: string): Promise<string> {
    if (this.versionCache.has(packageName)) {
      return this.versionCache.get(packageName)!;
    }

    try {
      const { stdout } = await execa('npm', ['view', packageName, 'version']);
      const version = stdout.trim();
      this.versionCache.set(packageName, version);
      return version;
    } catch {
      console.warn(`Failed to resolve version for ${packageName}, using fallback`);
      return '0.0.0';
    }
  }

  async resolveAllVersions(packages: string[]): Promise<Record<string, string>> {
    const versions: Record<string, string> = {};

    await Promise.all(
      packages.map(async (pkg) => {
        versions[pkg] = await this.resolveVersion(pkg);
      })
    );

    return versions;
  }

  getPackagesList(options: {
    includeAuth: boolean;
    includeMfa: boolean;
    includeRedis: boolean;
    includeQueue: boolean;
    includeEmail: boolean;
    includeScalar: boolean;
    includeHealth: boolean;
    isPostgres: boolean;
    isMongodb: boolean;
  }): string[] {
    const packages: string[] = [
      // Root packages
      '@types/node',
      'prettier',
      'turbo',
      'typescript',

      // Backend core
      '@fastify/cookie',
      '@fastify/cors',
      '@fastify/helmet',
      '@fastify/multipart',
      '@fastify/static',
      '@nestjs/common',
      '@nestjs/config',
      '@nestjs/core',
      '@nestjs/platform-fastify',
      'nestjs-pino',
      'nestjs-zod',
      'pino-http',
      'zod',
      'reflect-metadata',
      'rxjs',
      'dayjs',

      // Backend dev
      '@nestjs/cli',
      '@nestjs/schematics',
      '@nestjs/testing',
      '@swc/cli',
      '@swc/core',
      '@types/jest',
      'eslint',
      'jest',
      'pino-pretty',
      'source-map-support',
      'ts-jest',
      'ts-loader',
      'ts-node',
      'tsconfig-paths',

      // Frontend
      '@radix-ui/react-slot',
      'class-variance-authority',
      'clsx',
      'lucide-react',
      'next',
      'react',
      'react-dom',
      'tailwind-merge',
      '@tailwindcss/postcss',
      '@types/react',
      '@types/react-dom',
      'postcss',
      'tailwindcss',

      // Packages
      'tsup',

      // ESLint config
      '@typescript-eslint/eslint-plugin',
      '@typescript-eslint/parser',
      'eslint-config-prettier',
      'eslint-plugin-prettier'
    ];

    if (options.includeAuth) {
      packages.push(
        '@nestjs/jwt',
        '@nestjs/passport',
        'passport',
        'passport-jwt',
        'bcryptjs',
        '@types/bcryptjs',
        '@types/passport-jwt'
      );
    }

    if (options.includeMfa) {
      packages.push('speakeasy', 'qrcode', '@types/speakeasy', '@types/qrcode');
    }

    if (options.isPostgres) {
      packages.push('@nestjs/typeorm', 'typeorm', 'pg');
    }

    if (options.isMongodb) {
      packages.push('@nestjs/mongoose', 'mongoose');
    }

    if (options.includeRedis) {
      packages.push('ioredis');
    }

    if (options.includeQueue) {
      packages.push('@nestjs/bullmq', 'bullmq');
    }

    if (options.includeEmail) {
      packages.push('nodemailer', 'handlebars', '@types/nodemailer');
    }

    if (options.includeScalar) {
      packages.push('@nestjs/swagger');
    }

    if (options.includeHealth) {
      packages.push('@nestjs/terminus');
    }

    return [...new Set(packages)];
  }
}
