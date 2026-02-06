import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class MfaGenerator extends BaseGenerator {
  readonly name = 'MFA';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeMfa) {
      return;
    }

    const appName = (context.appName as string) || 'api';
    const modulesPath = this.getModulesPath(projectPath, appName);
    const dtosPath = this.getDtosPath(projectPath, appName);

    // Create directory structure
    await Promise.all([
      this.fileService.createDirectory(`${modulesPath}/mfa`),
      this.fileService.createDirectory(`${dtosPath}/mfa/request`),
      this.fileService.createDirectory(`${dtosPath}/mfa/response`),
    ]);

    // Generate SLIM MFA module files (only module, controller, service)
    await Promise.all([
      this.templateService.renderToFile(
        'features/mfa/mfa.module.ts.ejs',
        `${modulesPath}/mfa/mfa.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/mfa/mfa.controller.ts.ejs',
        `${modulesPath}/mfa/mfa.controller.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/mfa/mfa.service.ts.ejs',
        `${modulesPath}/mfa/mfa.service.ts`,
        context,
      ),
    ]);

    // Generate request DTOs
    await Promise.all([
      this.templateService.renderToFile(
        'features/mfa/dtos/request/verify-mfa.dto.ts.ejs',
        `${dtosPath}/mfa/request/verify-mfa.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/mfa/dtos/request/enable-mfa.dto.ts.ejs',
        `${dtosPath}/mfa/request/enable-mfa.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/mfa/dtos/request/index.ts.ejs',
        `${dtosPath}/mfa/request/index.ts`,
        context,
      ),
    ]);

    // Generate response DTOs
    await Promise.all([
      this.templateService.renderToFile(
        'features/mfa/dtos/response/mfa-setup-response.dto.ts.ejs',
        `${dtosPath}/mfa/response/mfa-setup-response.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/mfa/dtos/response/mfa-status-response.dto.ts.ejs',
        `${dtosPath}/mfa/response/mfa-status-response.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/mfa/dtos/response/index.ts.ejs',
        `${dtosPath}/mfa/response/index.ts`,
        context,
      ),
    ]);

    // Generate main index
    await this.templateService.renderToFile(
      'features/mfa/dtos/index.ts.ejs',
      `${dtosPath}/mfa/index.ts`,
      context,
    );

    // Generate validation schemas in packages
    const validationPath = `${projectPath}/packages/validation`;
    await this.fileService.createDirectory(`${validationPath}/src/schemas/mfa`);
    await Promise.all([
      this.templateService.renderToFile(
        'packages/validation/src/schemas/mfa/verify-mfa.schema.ts.ejs',
        `${validationPath}/src/schemas/mfa/verify-mfa.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/mfa/enable-mfa.schema.ts.ejs',
        `${validationPath}/src/schemas/mfa/enable-mfa.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/mfa/mfa-response.schema.ts.ejs',
        `${validationPath}/src/schemas/mfa/mfa-response.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/mfa/index.ts.ejs',
        `${validationPath}/src/schemas/mfa/index.ts`,
        context,
      ),
    ]);
  }
}
