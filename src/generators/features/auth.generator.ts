import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService, TemplateContext } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class AuthGenerator extends BaseGenerator {
  readonly name = 'Authentication';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeAuth) {
      return;
    }

    const appName = (context.appName as string) || 'api';
    const modulesPath = this.getModulesPath(projectPath, appName);
    const dtosPath = this.getDtosPath(projectPath, appName);
    const libPath = this.getLibPath(projectPath);
    const entitiesPath = this.getEntitiesPath(projectPath);
    const schemasPath = this.getSchemasPath(projectPath);
    const guardsPath = this.getGuardsPath(projectPath);
    const decoratorsPath = this.getDecoratorsPath(projectPath);

    // Create directory structure
    await Promise.all([
      this.fileService.createDirectory(`${modulesPath}/auth`),
      this.fileService.createDirectory(`${dtosPath}/auth/request`),
      this.fileService.createDirectory(`${dtosPath}/auth/response`),
      this.fileService.createDirectory(`${libPath}/modules/services`),
    ]);

    // Generate SLIM auth module files (only module, controller, service)
    await this.generateModuleFiles(modulesPath, context);

    // Generate DTOs in centralized location
    await this.generateDtoFiles(dtosPath, context);

    // Generate guards in lib
    await this.generateGuardFiles(guardsPath, context);

    // Generate decorators in lib
    await this.generateDecoratorFiles(decoratorsPath, context);

    // Generate entities/schemas in lib
    if (context.isPostgres) {
      await this.generateEntityFiles(entitiesPath, appName, context);
    } else {
      await this.generateSchemaFiles(schemasPath, appName, context);
    }

    // Generate JWT service in lib/modules/services
    await this.generateLibServices(libPath, context);

    // Generate validation schemas in packages
    await this.generateValidationFiles(projectPath, context);
  }

  private async generateModuleFiles(
    modulesPath: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'features/auth/auth.module.ts.ejs',
        `${modulesPath}/auth/auth.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/auth.controller.ts.ejs',
        `${modulesPath}/auth/auth.controller.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/auth.service.ts.ejs',
        `${modulesPath}/auth/auth.service.ts`,
        context,
      ),
    ]);
  }

  private async generateDtoFiles(
    dtosPath: string,
    context: TemplateContext,
  ): Promise<void> {
    // Generate request DTOs
    await Promise.all([
      this.templateService.renderToFile(
        'features/auth/dtos/request/login.dto.ts.ejs',
        `${dtosPath}/auth/request/login.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/dtos/request/register.dto.ts.ejs',
        `${dtosPath}/auth/request/register.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/dtos/request/refresh-token.dto.ts.ejs',
        `${dtosPath}/auth/request/refresh-token.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/dtos/request/index.ts.ejs',
        `${dtosPath}/auth/request/index.ts`,
        context,
      ),
    ]);

    // Generate response DTOs
    await Promise.all([
      this.templateService.renderToFile(
        'features/auth/dtos/response/auth-response.dto.ts.ejs',
        `${dtosPath}/auth/response/auth-response.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/dtos/response/token-response.dto.ts.ejs',
        `${dtosPath}/auth/response/token-response.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/dtos/response/index.ts.ejs',
        `${dtosPath}/auth/response/index.ts`,
        context,
      ),
    ]);

    // Generate main index
    await this.templateService.renderToFile(
      'features/auth/dtos/index.ts.ejs',
      `${dtosPath}/auth/index.ts`,
      context,
    );
  }

  private async generateGuardFiles(
    guardsPath: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'features/auth/guards/jwt-auth.guard.ts.ejs',
        `${guardsPath}/auth.guard.ts`,
        context,
      ),
    ]);
  }

  private async generateDecoratorFiles(
    decoratorsPath: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'features/auth/decorators/public-route.decorator.ts.ejs',
        `${decoratorsPath}/public-route.decorator.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/decorators/current-user.decorator.ts.ejs',
        `${decoratorsPath}/current-user.decorator.ts`,
        context,
      ),
    ]);
  }

  private async generateEntityFiles(
    entitiesPath: string,
    appName: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'features/auth/entities/user.entity.ts.ejs',
        `${entitiesPath}/${appName}/user.entity.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/entities/refresh-token.entity.ts.ejs',
        `${entitiesPath}/${appName}/refresh-token.entity.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/entities/blacklisted-token.entity.ts.ejs',
        `${entitiesPath}/${appName}/blacklisted-token.entity.ts`,
        context,
      ),
    ]);
  }

  private async generateSchemaFiles(
    schemasPath: string,
    appName: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'features/auth/schemas/user.schema.ts.ejs',
        `${schemasPath}/${appName}/user.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/auth/schemas/refresh-token.schema.ts.ejs',
        `${schemasPath}/${appName}/refresh-token.schema.ts`,
        context,
      ),
    ]);
  }

  private async generateLibServices(
    libPath: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'features/auth/services/jwt.strategy.ts.ejs',
        `${libPath}/modules/services/jwt.strategy.ts`,
        context,
      ),
    ]);
  }

  private async generateValidationFiles(
    projectPath: string,
    context: TemplateContext,
  ): Promise<void> {
    const validationPath = `${projectPath}/packages/validation`;

    await Promise.all([
      this.fileService.createDirectory(`${validationPath}/src/schemas/auth`),
    ]);

    await Promise.all([
      this.templateService.renderToFile(
        'packages/validation/src/schemas/auth/login.schema.ts.ejs',
        `${validationPath}/src/schemas/auth/login.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/auth/register.schema.ts.ejs',
        `${validationPath}/src/schemas/auth/register.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/auth/refresh-token.schema.ts.ejs',
        `${validationPath}/src/schemas/auth/refresh-token.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/auth/auth-response.schema.ts.ejs',
        `${validationPath}/src/schemas/auth/auth-response.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/auth/index.ts.ejs',
        `${validationPath}/src/schemas/auth/index.ts`,
        context,
      ),
    ]);
  }
}
