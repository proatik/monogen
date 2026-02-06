import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService, TemplateContext } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class RbacGenerator extends BaseGenerator {
  readonly name = 'RBAC';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeRbac) {
      return;
    }

    const appName = (context.appName as string) || 'api';
    const modulesPath = this.getModulesPath(projectPath, appName);
    const libPath = this.getLibPath(projectPath);
    const entitiesPath = this.getEntitiesPath(projectPath);
    const schemasPath = this.getSchemasPath(projectPath);
    const guardsPath = this.getGuardsPath(projectPath);
    const decoratorsPath = this.getDecoratorsPath(projectPath);
    const dtosPath = this.getDtosPath(projectPath, appName);
    const validationPath = this.getValidationPath(projectPath);

    // Create directory structure
    await Promise.all([
      this.fileService.createDirectory(`${modulesPath}/rbac`),
      this.fileService.createDirectory(`${dtosPath}/rbac/request`),
      this.fileService.createDirectory(`${dtosPath}/rbac/response`),
      this.fileService.createDirectory(`${validationPath}/src/schemas/rbac`),
    ]);

    // Generate SLIM module files (only module, controller, service)
    await this.generateModuleFiles(modulesPath, context);

    // Generate guards in lib
    await this.generateGuardFiles(guardsPath, context);

    // Generate decorators in lib
    await this.generateDecoratorFiles(decoratorsPath, context);

    // Generate DTOs
    await this.generateDtoFiles(dtosPath, context);

    // Generate validation schemas
    await this.generateValidationSchemas(validationPath, context);

    // Generate entities/schemas in lib
    if (context.isPostgres) {
      await this.generateEntityFiles(entitiesPath, appName, context);
    } else {
      await this.generateSchemaFiles(schemasPath, appName, context);
    }
  }

  private async generateModuleFiles(
    modulesPath: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'features/rbac/rbac.module.ts.ejs',
        `${modulesPath}/rbac/rbac.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/rbac.controller.ts.ejs',
        `${modulesPath}/rbac/rbac.controller.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/rbac.service.ts.ejs',
        `${modulesPath}/rbac/rbac.service.ts`,
        context,
      ),
    ]);
  }

  private async generateGuardFiles(
    guardsPath: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'features/rbac/guards/roles.guard.ts.ejs',
        `${guardsPath}/roles.guard.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/guards/permissions.guard.ts.ejs',
        `${guardsPath}/permissions.guard.ts`,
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
        'features/rbac/decorators/roles.decorator.ts.ejs',
        `${decoratorsPath}/role.decorator.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/decorators/permissions.decorator.ts.ejs',
        `${decoratorsPath}/permission.decorator.ts`,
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
        'features/rbac/entities/role.entity.ts.ejs',
        `${entitiesPath}/${appName}/role.entity.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/entities/permission.entity.ts.ejs',
        `${entitiesPath}/${appName}/permission.entity.ts`,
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
        'features/rbac/schemas/role.schema.ts.ejs',
        `${schemasPath}/${appName}/role.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/schemas/permission.schema.ts.ejs',
        `${schemasPath}/${appName}/permission.schema.ts`,
        context,
      ),
    ]);
  }

  private async generateDtoFiles(
    dtosPath: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      // Request DTOs
      this.templateService.renderToFile(
        'features/rbac/dtos/request/create-role.dto.ts.ejs',
        `${dtosPath}/rbac/request/create-role.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/dtos/request/update-role.dto.ts.ejs',
        `${dtosPath}/rbac/request/update-role.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/dtos/request/create-permission.dto.ts.ejs',
        `${dtosPath}/rbac/request/create-permission.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/dtos/request/index.ts.ejs',
        `${dtosPath}/rbac/request/index.ts`,
        context,
      ),
      // Response DTOs
      this.templateService.renderToFile(
        'features/rbac/dtos/response/role-response.dto.ts.ejs',
        `${dtosPath}/rbac/response/role-response.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/dtos/response/permission-response.dto.ts.ejs',
        `${dtosPath}/rbac/response/permission-response.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/rbac/dtos/response/index.ts.ejs',
        `${dtosPath}/rbac/response/index.ts`,
        context,
      ),
      // Index
      this.templateService.renderToFile(
        'features/rbac/dtos/index.ts.ejs',
        `${dtosPath}/rbac/index.ts`,
        context,
      ),
    ]);
  }

  private async generateValidationSchemas(
    validationPath: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'packages/validation/src/schemas/rbac/role.schema.ts.ejs',
        `${validationPath}/src/schemas/rbac/role.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/rbac/permission.schema.ts.ejs',
        `${validationPath}/src/schemas/rbac/permission.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/rbac/index.ts.ejs',
        `${validationPath}/src/schemas/rbac/index.ts`,
        context,
      ),
    ]);
  }
}
