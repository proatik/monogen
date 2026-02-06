import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class PostgresGenerator extends BaseGenerator {
  readonly name = 'PostgreSQL';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.isPostgres) {
      return;
    }

    const libPath = this.getLibPath(projectPath);
    const pgPath = `${libPath}/modules/pg`;
    const entitiesPath = `${pgPath}/entities`;
    const appName = (context.appName as string) || 'api';

    // Create directory structure
    await Promise.all([
      this.fileService.createDirectory(`${entitiesPath}/base`),
      this.fileService.createDirectory(`${entitiesPath}/${appName}`),
      this.fileService.createDirectory(`${pgPath}/migrations`),
    ]);

    // Generate pg module files
    await Promise.all([
      this.templateService.renderToFile(
        'database/postgres/pg.module.ts.ejs',
        `${pgPath}/pg.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'database/postgres/pg.service.ts.ejs',
        `${pgPath}/pg.service.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'database/postgres/index.ts.ejs',
        `${pgPath}/index.ts`,
        context,
      ),
    ]);

    // Generate base entities
    await Promise.all([
      this.templateService.renderToFile(
        'database/postgres/entities/base.entity.ts.ejs',
        `${entitiesPath}/base/base.entity.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'database/postgres/entities/uuid-base.entity.ts.ejs',
        `${entitiesPath}/base/uuid-base.entity.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'database/postgres/entities/index.ts.ejs',
        `${entitiesPath}/base/index.ts`,
        context,
      ),
    ]);

    // Generate app-specific entities index
    await this.templateService.renderToFile(
      'database/postgres/entities/app-index.ts.ejs',
      `${entitiesPath}/${appName}/index.ts`,
      context,
    );

    // Generate main entities index that re-exports from base and app folders
    await this.templateService.renderToFile(
      'database/postgres/entities/entities-index.ts.ejs',
      `${entitiesPath}/index.ts`,
      context,
    );
  }
}
