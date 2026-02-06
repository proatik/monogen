import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService, TemplateContext } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class ApiGenerator extends BaseGenerator {
  readonly name = 'API';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;
    const backendPath = this.getBackendPath(projectPath);
    const appPath = this.getAppPath(projectPath, context.appName || 'api');
    const appSrcPath = this.getAppSrcPath(projectPath, context.appName || 'api');
    const libPath = this.getLibPath(projectPath);

    // Create NestJS monorepo directory structure
    await this.createDirectoryStructure(projectPath, context);

    // Generate root backend configuration files
    await this.generateBackendConfig(backendPath, context);

    // Generate app-specific files
    await this.generateAppFiles(appPath, appSrcPath, context);

    // Generate library files
    await this.generateLibraryFiles(libPath, context);
  }

  private async createDirectoryStructure(
    projectPath: string,
    context: { appName?: string; isPostgres?: boolean; isMongodb?: boolean },
  ): Promise<void> {
    const appName = context.appName || 'api';
    const backendPath = this.getBackendPath(projectPath);

    // App directories
    const appDirs = [
      `${backendPath}/apps/${appName}/src/modules`,
      `${backendPath}/apps/${appName}/src/dtos`,
      `${backendPath}/apps/${appName}/src/dtos/common`,
    ];

    // Library directories
    const libDirs = [
      `${backendPath}/libs/library/src/modules/env`,
      `${backendPath}/libs/library/src/modules/logger`,
      `${backendPath}/libs/library/src/modules/services`,
      `${backendPath}/libs/library/src/decorators`,
      `${backendPath}/libs/library/src/guards`,
      `${backendPath}/libs/library/src/pipes`,
      `${backendPath}/libs/library/src/exceptions`,
      `${backendPath}/libs/library/src/functions`,
      `${backendPath}/libs/library/src/constants`,
      `${backendPath}/libs/library/src/fastify`,
    ];

    // Database-specific directories
    if (context.isPostgres) {
      libDirs.push(
        `${backendPath}/libs/library/src/modules/pg`,
        `${backendPath}/libs/library/src/modules/pg/entities/base`,
        `${backendPath}/libs/library/src/modules/pg/entities/${appName}`,
        `${backendPath}/libs/library/src/modules/pg/migrations`,
      );
    }

    if (context.isMongodb) {
      libDirs.push(
        `${backendPath}/libs/library/src/modules/mongo`,
        `${backendPath}/libs/library/src/modules/mongo/schemas/base`,
        `${backendPath}/libs/library/src/modules/mongo/schemas/${appName}`,
      );
    }

    await Promise.all([
      ...appDirs.map((dir) => this.fileService.createDirectory(dir)),
      ...libDirs.map((dir) => this.fileService.createDirectory(dir)),
    ]);
  }

  private async generateBackendConfig(
    backendPath: string,
    context: TemplateContext,
  ): Promise<void> {
    await Promise.all([
      this.templateService.renderToFile(
        'apps/backend/package.json.ejs',
        `${backendPath}/package.json`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/nest-cli.json.ejs',
        `${backendPath}/nest-cli.json`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/tsconfig.json.ejs',
        `${backendPath}/tsconfig.json`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/.env.example.ejs',
        `${backendPath}/.env.example`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/README.md.ejs',
        `${backendPath}/README.md`,
        context,
      ),
    ]);
  }

  private async generateAppFiles(
    appPath: string,
    appSrcPath: string,
    context: TemplateContext,
  ): Promise<void> {
    // Generate app tsconfig
    await this.templateService.renderToFile(
      'apps/backend/apps/app/tsconfig.app.json.ejs',
      `${appPath}/tsconfig.app.json`,
      context,
    );

    // Generate main app files
    await Promise.all([
      this.templateService.renderToFile(
        'apps/backend/src/main.ts.ejs',
        `${appSrcPath}/main.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/app.module.ts.ejs',
        `${appSrcPath}/app.module.ts`,
        context,
      ),
    ]);

    // Generate common DTOs
    await Promise.all([
      this.templateService.renderToFile(
        'features/common/dtos/message-response.dto.ts.ejs',
        `${appSrcPath}/dtos/common/message-response.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/common/dtos/paginated-meta.dto.ts.ejs',
        `${appSrcPath}/dtos/common/paginated-meta.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/common/dtos/pagination.dto.ts.ejs',
        `${appSrcPath}/dtos/common/pagination.dto.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/common/dtos/index.ts.ejs',
        `${appSrcPath}/dtos/common/index.ts`,
        context,
      ),
    ]);
  }

  private async generateLibraryFiles(
    libPath: string,
    context: TemplateContext,
  ): Promise<void> {
    const backendPath = libPath.replace('/libs/library/src', '');

    // Generate library tsconfig
    await this.templateService.renderToFile(
      'apps/backend/libs/library/tsconfig.lib.json.ejs',
      `${backendPath}/libs/library/tsconfig.lib.json`,
      context,
    );

    // Generate library index and main module
    await Promise.all([
      this.templateService.renderToFile(
        'apps/backend/src/lib/index.ts.ejs',
        `${libPath}/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/lib.module.ts.ejs',
        `${libPath}/lib.module.ts`,
        context,
      ),
    ]);

    // Generate env module
    await Promise.all([
      this.templateService.renderToFile(
        'apps/backend/src/lib/modules/env/env.module.ts.ejs',
        `${libPath}/modules/env/env.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/modules/env/env.service.ts.ejs',
        `${libPath}/modules/env/env.service.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/modules/env/env.schema.ts.ejs',
        `${libPath}/modules/env/env.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/modules/env/index.ts.ejs',
        `${libPath}/modules/env/index.ts`,
        context,
      ),
    ]);

    // Generate logger module
    await Promise.all([
      this.templateService.renderToFile(
        'features/logger/logger.module.ts.ejs',
        `${libPath}/modules/logger/logger.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/logger/index.ts.ejs',
        `${libPath}/modules/logger/index.ts`,
        context,
      ),
    ]);

    // Generate fastify module
    await Promise.all([
      this.templateService.renderToFile(
        'apps/backend/src/lib/fastify/fastify.adapter.ts.ejs',
        `${libPath}/fastify/fastify.adapter.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/fastify/fastify.builder.ts.ejs',
        `${libPath}/fastify/fastify.builder.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/fastify/index.ts.ejs',
        `${libPath}/fastify/index.ts`,
        context,
      ),
    ]);

    // Generate common lib files (decorators, guards, exceptions)
    await Promise.all([
      this.templateService.renderToFile(
        'apps/backend/src/lib/decorators/index.ts.ejs',
        `${libPath}/decorators/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/guards/index.ts.ejs',
        `${libPath}/guards/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/exceptions/http.exception.ts.ejs',
        `${libPath}/exceptions/http.exception.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/exceptions/index.ts.ejs',
        `${libPath}/exceptions/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/backend/src/lib/functions/index.ts.ejs',
        `${libPath}/functions/index.ts`,
        context,
      ),
    ]);
  }
}
