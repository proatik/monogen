import { TemplateContext } from '../services/template.service';

export interface GeneratorOptions {
  projectPath: string;
  context: TemplateContext;
}

export interface Generator {
  readonly name: string;
  generate(options: GeneratorOptions): Promise<void>;
}

export abstract class BaseGenerator implements Generator {
  abstract readonly name: string;

  abstract generate(options: GeneratorOptions): Promise<void>;

  // Root paths
  protected getBackendPath(projectPath: string): string {
    return `${projectPath}/apps/backend`;
  }

  protected getFrontendPath(projectPath: string): string {
    return `${projectPath}/apps/frontend`;
  }

  protected getPackagesPath(projectPath: string): string {
    return `${projectPath}/packages`;
  }

  // NestJS Monorepo paths - App
  protected getAppPath(projectPath: string, appName = 'api'): string {
    return `${projectPath}/apps/backend/apps/${appName}`;
  }

  protected getAppSrcPath(projectPath: string, appName = 'api'): string {
    return `${projectPath}/apps/backend/apps/${appName}/src`;
  }

  protected getModulesPath(projectPath: string, appName = 'api'): string {
    return `${projectPath}/apps/backend/apps/${appName}/src/modules`;
  }

  protected getDtosPath(projectPath: string, appName = 'api'): string {
    return `${projectPath}/apps/backend/apps/${appName}/src/dtos`;
  }

  // NestJS Monorepo paths - Library
  protected getLibPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src`;
  }

  protected getLibModulesPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src/modules`;
  }

  protected getEntitiesPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src/modules/pg/entities`;
  }

  protected getSchemasPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src/modules/mongo/schemas`;
  }

  protected getGuardsPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src/guards`;
  }

  protected getDecoratorsPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src/decorators`;
  }

  protected getExceptionsPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src/exceptions`;
  }

  protected getFunctionsPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src/functions`;
  }

  protected getPipesPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src/pipes`;
  }

  protected getFastifyPath(projectPath: string): string {
    return `${projectPath}/apps/backend/libs/library/src/fastify`;
  }

  protected getValidationPath(projectPath: string): string {
    return `${projectPath}/packages/validation`;
  }

  // Legacy path for backward compatibility (deprecated)
  /** @deprecated Use getAppSrcPath instead */
  protected getSrcPath(projectPath: string): string {
    return this.getAppSrcPath(projectPath);
  }
}
