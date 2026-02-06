import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService, TemplateContext } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class UserGenerator extends BaseGenerator {
  readonly name = 'User Management';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeUser) {
      return;
    }

    const appName = (context.appName as string) || 'api';
    const modulesPath = this.getModulesPath(projectPath, appName);
    const dtosPath = this.getDtosPath(projectPath, appName);

    // Create directory structure
    await Promise.all([
      this.fileService.createDirectory(`${modulesPath}/user`),
      this.fileService.createDirectory(`${dtosPath}/user/request`),
      this.fileService.createDirectory(`${dtosPath}/user/response`),
    ]);

    // Generate SLIM module files (only module, controller, service)
    await Promise.all([
      this.templateService.renderToFile(
        'features/user/user.module.ts.ejs',
        `${modulesPath}/user/user.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/user/user.controller.ts.ejs',
        `${modulesPath}/user/user.controller.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/user/user.service.ts.ejs',
        `${modulesPath}/user/user.service.ts`,
        context,
      ),
    ]);

    // Generate request DTOs
    await Promise.all([
      this.templateService.renderToFile(
        'features/user/dtos/request/update-user.dto.ts.ejs',
        `${dtosPath}/user/request/update-user.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/user/dtos/request/index.ts.ejs',
        `${dtosPath}/user/request/index.ts`,
        context,
      ),
    ]);

    // Generate response DTOs
    await Promise.all([
      this.templateService.renderToFile(
        'features/user/dtos/response/user-response.dto.ts.ejs',
        `${dtosPath}/user/response/user-response.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/user/dtos/response/user-list-response.dto.ts.ejs',
        `${dtosPath}/user/response/user-list-response.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/user/dtos/response/index.ts.ejs',
        `${dtosPath}/user/response/index.ts`,
        context,
      ),
    ]);

    // Generate main index
    await this.templateService.renderToFile(
      'features/user/dtos/index.ts.ejs',
      `${dtosPath}/user/index.ts`,
      context,
    );

    // Generate validation schemas in packages
    const validationPath = `${projectPath}/packages/validation`;
    await this.fileService.createDirectory(`${validationPath}/src/schemas/user`);
    await Promise.all([
      this.templateService.renderToFile(
        'packages/validation/src/schemas/user/user.schema.ts.ejs',
        `${validationPath}/src/schemas/user/user.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/user/update-user.schema.ts.ejs',
        `${validationPath}/src/schemas/user/update-user.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/user/index.ts.ejs',
        `${validationPath}/src/schemas/user/index.ts`,
        context,
      ),
    ]);
  }
}
