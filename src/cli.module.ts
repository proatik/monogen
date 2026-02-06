import { Module } from '@nestjs/common';
import { NewCommand } from './commands/new/new.command';
import { NewQuestions } from './commands/new/new.questions';
import { NewService } from './commands/new/new.service';
import { VersionCommand } from './commands/version/version.command';
import { TemplateService } from './services/template.service';
import { FileService } from './services/file.service';
import { DependencyResolverService } from './services/dependency-resolver.service';
import { PackageManagerService } from './services/package-manager.service';
import { VersionResolverService } from './services/version-resolver.service';
import { MonorepoGenerator } from './generators/base/monorepo.generator';
import { ApiGenerator } from './generators/base/api.generator';
import { WebGenerator } from './generators/base/web.generator';
import { PackagesGenerator } from './generators/base/packages.generator';
import { PostgresGenerator } from './generators/database/postgres.generator';
import { MongodbGenerator } from './generators/database/mongodb.generator';
import { AuthGenerator } from './generators/features/auth.generator';
import { MfaGenerator } from './generators/features/mfa.generator';
import { UserGenerator } from './generators/features/user.generator';
import { RbacGenerator } from './generators/features/rbac.generator';
import { EmailGenerator } from './generators/features/email.generator';
import { RedisGenerator } from './generators/features/redis.generator';
import { QueueGenerator } from './generators/features/queue.generator';
import { ScalarGenerator } from './generators/features/scalar.generator';
import { AuditGenerator } from './generators/features/audit.generator';
import { HealthGenerator } from './generators/features/health.generator';
import { GeneratorRegistry } from './generators/generator.registry';

@Module({
  providers: [
    // Commands
    NewCommand,
    NewQuestions,
    NewService,
    VersionCommand,

    // Services
    TemplateService,
    FileService,
    DependencyResolverService,
    PackageManagerService,
    VersionResolverService,

    // Generators
    GeneratorRegistry,
    MonorepoGenerator,
    ApiGenerator,
    WebGenerator,
    PackagesGenerator,
    PostgresGenerator,
    MongodbGenerator,
    AuthGenerator,
    MfaGenerator,
    UserGenerator,
    RbacGenerator,
    EmailGenerator,
    RedisGenerator,
    QueueGenerator,
    ScalarGenerator,
    AuditGenerator,
    HealthGenerator,
  ],
})
export class CliModule {}
