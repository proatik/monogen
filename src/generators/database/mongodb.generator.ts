import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class MongodbGenerator extends BaseGenerator {
  readonly name = 'MongoDB';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.isMongodb) {
      return;
    }

    const libPath = this.getLibPath(projectPath);
    const mongoPath = `${libPath}/modules/mongo`;
    const schemasPath = `${mongoPath}/schemas`;
    const appName = (context.appName as string) || 'api';

    // Create directory structure
    await Promise.all([
      this.fileService.createDirectory(`${schemasPath}/base`),
      this.fileService.createDirectory(`${schemasPath}/${appName}`),
    ]);

    // Generate mongo module files
    await Promise.all([
      this.templateService.renderToFile(
        'database/mongodb/mongo.module.ts.ejs',
        `${mongoPath}/mongo.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'database/mongodb/mongo.service.ts.ejs',
        `${mongoPath}/mongo.service.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'database/mongodb/index.ts.ejs',
        `${mongoPath}/index.ts`,
        context,
      ),
    ]);

    // Generate base schemas
    await Promise.all([
      this.templateService.renderToFile(
        'database/mongodb/schemas/base.schema.ts.ejs',
        `${schemasPath}/base/base.schema.ts`,
        context
      ),
      this.templateService.renderToFile(
        'database/mongodb/schemas/index.ts.ejs',
        `${schemasPath}/base/index.ts`,
        context
      ),
      this.templateService.renderToFile(
        'database/mongodb/schemas/root-index.ts.ejs',
        `${schemasPath}/index.ts`,
        context
      )
    ]);

    // Generate app-specific schemas index
    await this.templateService.renderToFile(
      'database/mongodb/schemas/app-index.ts.ejs',
      `${schemasPath}/${appName}/index.ts`,
      context,
    );
  }
}
