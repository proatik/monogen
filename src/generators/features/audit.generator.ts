import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class AuditGenerator extends BaseGenerator {
  readonly name = 'Audit Logging';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeAudit) {
      return;
    }

    const appName = (context.appName as string) || 'api';
    const libPath = this.getLibPath(projectPath);
    const auditPath = `${libPath}/modules/audit`;
    const entitiesPath = this.getEntitiesPath(projectPath);
    const schemasPath = this.getSchemasPath(projectPath);

    // Create directory structure
    await this.fileService.createDirectory(auditPath);

    // Generate audit module in lib/modules/audit
    await Promise.all([
      this.templateService.renderToFile(
        'features/audit/index.ts.ejs',
        `${auditPath}/index.ts`,
        context
      ),
      this.templateService.renderToFile(
        'features/audit/audit.module.ts.ejs',
        `${auditPath}/audit.module.ts`,
        context
      ),
      this.templateService.renderToFile(
        'features/audit/audit.service.ts.ejs',
        `${auditPath}/audit.service.ts`,
        context
      ),
      this.templateService.renderToFile(
        'features/audit/audit.interceptor.ts.ejs',
        `${auditPath}/audit.interceptor.ts`,
        context
      )
    ]);

    // Generate audit entity/schema in lib
    if (context.isPostgres) {
      await this.templateService.renderToFile(
        'features/audit/entities/audit-log.entity.ts.ejs',
        `${entitiesPath}/${appName}/audit-log.entity.ts`,
        context
      );
    } else {
      await this.templateService.renderToFile(
        'features/audit/schemas/audit-log.schema.ts.ejs',
        `${schemasPath}/${appName}/audit-log.schema.ts`,
        context
      );
    }
  }
}
