import { Injectable } from '@nestjs/common';
import * as path from 'path';
import { GeneratorRegistry } from '../../generators/generator.registry';
import { DependencyResolverService } from '../../services/dependency-resolver.service';
import { PackageManagerService } from '../../services/package-manager.service';
import { VersionResolverService } from '../../services/version-resolver.service';
import { FileService } from '../../services/file.service';
import { TemplateContext } from '../../services/template.service';
import { DatabaseType } from '../../config/database.config';
import { FeatureId, getFeatureById } from '../../config/features.config';
import { withSpinner, warning, showProjectCreated } from '../../ui';

export interface GenerateProjectOptions {
  projectName: string;
  projectPath: string;
  database: DatabaseType;
  features: FeatureId[];
  includeWeb: boolean;
  description: string;
  skipInstall?: boolean;
  skipGit?: boolean;
}

@Injectable()
export class NewService {
  constructor(
    private readonly generatorRegistry: GeneratorRegistry,
    private readonly dependencyResolver: DependencyResolverService,
    private readonly packageManager: PackageManagerService,
    private readonly versionResolver: VersionResolverService,
    private readonly fileService: FileService
  ) {}

  async generate(options: GenerateProjectOptions): Promise<void> {
    const { projectName, projectPath, database, features, includeWeb, description, skipInstall, skipGit } = options;

    // Resolve dependencies and get generation order
    const resolvedFeatures = this.dependencyResolver.resolveFeatures(features);
    const orderedFeatures = this.dependencyResolver.getGenerationOrder(resolvedFeatures);

    // Check for auto-added dependencies
    const addedDeps = resolvedFeatures.filter((f) => !features.includes(f));
    if (addedDeps.length > 0) {
      const addedNames = addedDeps.map((f) => getFeatureById(f)?.name || f);
      warning(`Auto-added required dependencies: ${addedNames.join(', ')}`);
    }

    // Resolve package versions
    const versionOptions = {
      includeAuth: orderedFeatures.includes(FeatureId.AUTH),
      includeMfa: orderedFeatures.includes(FeatureId.MFA),
      includeRedis: orderedFeatures.includes(FeatureId.REDIS),
      includeQueue: orderedFeatures.includes(FeatureId.QUEUE),
      includeEmail: orderedFeatures.includes(FeatureId.EMAIL),
      includeScalar: orderedFeatures.includes(FeatureId.SCALAR),
      includeHealth: orderedFeatures.includes(FeatureId.HEALTH),
      isPostgres: database === DatabaseType.POSTGRES,
      isMongodb: database === DatabaseType.MONGODB
    };

    const packagesList = this.versionResolver.getPackagesList(versionOptions);
    let versions: Record<string, string> = {};

    await withSpinner('Resolving package versions...', async () => {
      versions = await this.versionResolver.resolveAllVersions(packagesList);
    }, 'Package versions resolved');

    // Build template context
    const context = this.buildContext(projectName, description, database, orderedFeatures, includeWeb, versions);

    // Generate project
    await this.generateProject(projectPath, context, database, orderedFeatures);

    // Install dependencies
    if (!skipInstall) {
      await withSpinner('Installing dependencies...', async () => {
        await this.packageManager.install(projectPath);
      }, 'Dependencies installed');
    }

    // Initialize git
    if (!skipGit) {
      await withSpinner('Initializing git repository...', async () => {
        await this.packageManager.initGit(projectPath);
      }, 'Git repository initialized');
    }

    // Show success message
    const featureNames = orderedFeatures
      .map((f) => getFeatureById(f)?.name || f)
      .filter(Boolean) as string[];

    showProjectCreated(
      projectName,
      database === DatabaseType.POSTGRES ? 'PostgreSQL' : 'MongoDB',
      featureNames,
    );
  }

  private buildContext(
    projectName: string,
    description: string,
    database: DatabaseType,
    features: FeatureId[],
    includeWeb: boolean,
    versions: Record<string, string>
  ): TemplateContext {
    return {
      projectName,
      appName: 'api',
      description,
      database,
      features,
      includeWeb,
      includeAuth: features.includes(FeatureId.AUTH),
      includeMfa: features.includes(FeatureId.MFA),
      includeUser: features.includes(FeatureId.USER),
      includeRbac: features.includes(FeatureId.RBAC),
      includeEmail: features.includes(FeatureId.EMAIL),
      includeRedis: features.includes(FeatureId.REDIS),
      includeQueue: features.includes(FeatureId.QUEUE),
      includeScalar: features.includes(FeatureId.SCALAR),
      includeAudit: features.includes(FeatureId.AUDIT),
      includeHealth: features.includes(FeatureId.HEALTH),
      isPostgres: database === DatabaseType.POSTGRES,
      isMongodb: database === DatabaseType.MONGODB,
      versions
    };
  }

  private async generateProject(
    projectPath: string,
    context: TemplateContext,
    database: DatabaseType,
    features: FeatureId[],
  ): Promise<void> {
    const options = { projectPath, context };

    // Generate monorepo structure
    await withSpinner('Creating project structure...', async () => {
      await this.generatorRegistry.getMonorepoGenerator().generate(options);
    }, 'Created root configuration');

    // Generate API application
    await withSpinner('Generating API application (Fastify)...', async () => {
      await this.generatorRegistry.getApiGenerator().generate(options);
    }, 'Generated API application (Fastify)');

    // Generate packages
    await withSpinner('Generating shared packages...', async () => {
      await this.generatorRegistry.getPackagesGenerator().generate(options);
    }, 'Generated shared packages');

    // Generate database module
    const dbName = database === DatabaseType.POSTGRES ? 'PostgreSQL (TypeORM)' : 'MongoDB (Mongoose)';
    await withSpinner(`Adding ${dbName} module...`, async () => {
      await this.generatorRegistry.getDatabaseGenerator(database).generate(options);
    }, `Added ${dbName} module`);

    // Generate feature modules
    for (const featureId of features) {
      const feature = getFeatureById(featureId);
      if (feature) {
        await withSpinner(`Adding ${feature.name} module...`, async () => {
          await this.generatorRegistry.getFeatureGenerator(featureId).generate(options);
        }, `Added ${feature.name} module`);
      }
    }

    // Generate web app if selected
    if (context.includeWeb) {
      await withSpinner('Generating Next.js web application...', async () => {
        await this.generatorRegistry.getWebGenerator().generate(options);
      }, 'Generated Next.js web application');
    }
  }
}
