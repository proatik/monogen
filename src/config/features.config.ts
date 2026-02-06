export enum FeatureId {
  AUTH = 'auth',
  MFA = 'mfa',
  USER = 'user',
  RBAC = 'rbac',
  EMAIL = 'email',
  REDIS = 'redis',
  QUEUE = 'queue',
  SCALAR = 'scalar',
  AUDIT = 'audit',
  HEALTH = 'health',
}

export interface FeatureConfig {
  id: FeatureId;
  name: string;
  description: string;
  dependencies: FeatureId[];
  recommendsDependencies?: FeatureId[];
}

// Ordered by importance: core features first, optional features later
export const FEATURES: FeatureConfig[] = [
  // Core features - most apps need these
  {
    id: FeatureId.AUTH,
    name: 'Authentication',
    description: 'JWT + refresh tokens',
    dependencies: [],
  },
  {
    id: FeatureId.USER,
    name: 'User Management',
    description: 'User CRUD operations',
    dependencies: [],
  },
  {
    id: FeatureId.RBAC,
    name: 'RBAC',
    description: 'Roles & Permissions',
    dependencies: [FeatureId.AUTH],
  },
  {
    id: FeatureId.HEALTH,
    name: 'Health Checks',
    description: 'Health endpoints',
    dependencies: [],
  },
  {
    id: FeatureId.SCALAR,
    name: 'API Docs',
    description: 'Scalar OpenAPI docs',
    dependencies: [],
  },

  // Optional features
  {
    id: FeatureId.REDIS,
    name: 'Redis',
    description: 'Caching layer',
    dependencies: [],
  },
  {
    id: FeatureId.QUEUE,
    name: 'Job Queues',
    description: 'BullMQ background jobs',
    dependencies: [FeatureId.REDIS],
  },
  {
    id: FeatureId.EMAIL,
    name: 'Email',
    description: 'SMTP email service',
    dependencies: [],
  },
  {
    id: FeatureId.AUDIT,
    name: 'Audit Logging',
    description: 'Action tracking',
    dependencies: [],
    recommendsDependencies: [FeatureId.AUTH],
  },
  {
    id: FeatureId.MFA,
    name: 'MFA',
    description: 'TOTP two-factor auth',
    dependencies: [FeatureId.AUTH],
  },
];

export function getFeatureById(id: FeatureId): FeatureConfig | undefined {
  return FEATURES.find((f) => f.id === id);
}

export function getFeatureDependencies(id: FeatureId): FeatureId[] {
  const feature = getFeatureById(id);
  return feature?.dependencies || [];
}

export function getAllDependencies(featureIds: FeatureId[]): FeatureId[] {
  const allDeps = new Set<FeatureId>(featureIds);

  let changed = true;
  while (changed) {
    changed = false;
    for (const id of allDeps) {
      const deps = getFeatureDependencies(id);
      for (const dep of deps) {
        if (!allDeps.has(dep)) {
          allDeps.add(dep);
          changed = true;
        }
      }
    }
  }

  return Array.from(allDeps);
}
