import { Injectable } from '@nestjs/common';
import { Generator } from './generator.interface';
import { MonorepoGenerator } from './base/monorepo.generator';
import { ApiGenerator } from './base/api.generator';
import { WebGenerator } from './base/web.generator';
import { PackagesGenerator } from './base/packages.generator';
import { PostgresGenerator } from './database/postgres.generator';
import { MongodbGenerator } from './database/mongodb.generator';
import { AuthGenerator } from './features/auth.generator';
import { MfaGenerator } from './features/mfa.generator';
import { UserGenerator } from './features/user.generator';
import { RbacGenerator } from './features/rbac.generator';
import { EmailGenerator } from './features/email.generator';
import { RedisGenerator } from './features/redis.generator';
import { QueueGenerator } from './features/queue.generator';
import { ScalarGenerator } from './features/scalar.generator';
import { AuditGenerator } from './features/audit.generator';
import { HealthGenerator } from './features/health.generator';
import { FeatureId } from '../config/features.config';
import { DatabaseType } from '../config/database.config';

@Injectable()
export class GeneratorRegistry {
  constructor(
    private readonly monorepoGenerator: MonorepoGenerator,
    private readonly apiGenerator: ApiGenerator,
    private readonly webGenerator: WebGenerator,
    private readonly packagesGenerator: PackagesGenerator,
    private readonly postgresGenerator: PostgresGenerator,
    private readonly mongodbGenerator: MongodbGenerator,
    private readonly authGenerator: AuthGenerator,
    private readonly mfaGenerator: MfaGenerator,
    private readonly userGenerator: UserGenerator,
    private readonly rbacGenerator: RbacGenerator,
    private readonly emailGenerator: EmailGenerator,
    private readonly redisGenerator: RedisGenerator,
    private readonly queueGenerator: QueueGenerator,
    private readonly scalarGenerator: ScalarGenerator,
    private readonly auditGenerator: AuditGenerator,
    private readonly healthGenerator: HealthGenerator,
  ) {}

  getMonorepoGenerator(): Generator {
    return this.monorepoGenerator;
  }

  getApiGenerator(): Generator {
    return this.apiGenerator;
  }

  getWebGenerator(): Generator {
    return this.webGenerator;
  }

  getPackagesGenerator(): Generator {
    return this.packagesGenerator;
  }

  getDatabaseGenerator(type: DatabaseType): Generator {
    switch (type) {
      case DatabaseType.POSTGRES:
        return this.postgresGenerator;
      case DatabaseType.MONGODB:
        return this.mongodbGenerator;
      default:
        throw new Error(`Unknown database type: ${type}`);
    }
  }

  getFeatureGenerator(featureId: FeatureId): Generator {
    switch (featureId) {
      case FeatureId.AUTH:
        return this.authGenerator;
      case FeatureId.MFA:
        return this.mfaGenerator;
      case FeatureId.USER:
        return this.userGenerator;
      case FeatureId.RBAC:
        return this.rbacGenerator;
      case FeatureId.EMAIL:
        return this.emailGenerator;
      case FeatureId.REDIS:
        return this.redisGenerator;
      case FeatureId.QUEUE:
        return this.queueGenerator;
      case FeatureId.SCALAR:
        return this.scalarGenerator;
      case FeatureId.AUDIT:
        return this.auditGenerator;
      case FeatureId.HEALTH:
        return this.healthGenerator;
      default:
        throw new Error(`Unknown feature: ${featureId}`);
    }
  }
}
