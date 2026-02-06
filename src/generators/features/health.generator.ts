import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class HealthGenerator extends BaseGenerator {
  readonly name = 'Health Checks';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeHealth) {
      return;
    }

    const libPath = this.getLibPath(projectPath);
    const healthPath = `${libPath}/modules/health`;

    // Create directory structure
    await Promise.all([
      this.fileService.createDirectory(healthPath),
      this.fileService.createDirectory(`${healthPath}/indicators`),
    ]);

    // Generate health module in lib (shared module)
    await Promise.all([
      this.templateService.renderToFile(
        'features/health/index.ts.ejs',
        `${healthPath}/index.ts`,
        context
      ),
      this.templateService.renderToFile(
        'features/health/health.module.ts.ejs',
        `${healthPath}/health.module.ts`,
        context
      ),
      this.templateService.renderToFile(
        'features/health/health.controller.ts.ejs',
        `${healthPath}/health.controller.ts`,
        context
      ),
      this.templateService.renderToFile(
        'features/health/health.service.ts.ejs',
        `${healthPath}/health.service.ts`,
        context
      )
    ]);

    // Generate health indicators
    // Database indicator for both PostgreSQL and MongoDB
    await this.templateService.renderToFile(
      'features/health/indicators/database-health.indicator.ts.ejs',
      `${healthPath}/indicators/database-health.indicator.ts`,
      context,
    );

    if (context.includeRedis) {
      await this.templateService.renderToFile(
        'features/health/indicators/redis-health.indicator.ts.ejs',
        `${healthPath}/indicators/redis-health.indicator.ts`,
        context,
      );
    }
  }
}
