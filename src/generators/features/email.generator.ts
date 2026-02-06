import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class EmailGenerator extends BaseGenerator {
  readonly name = 'Email Service';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeEmail) {
      return;
    }

    const libPath = this.getLibPath(projectPath);
    const emailPath = `${libPath}/modules/email`;
    const emailTemplatesPath = `${libPath}/email-templates`;

    // Create directory structure
    await Promise.all([
      this.fileService.createDirectory(emailPath),
      this.fileService.createDirectory(emailTemplatesPath)
    ]);

    // Generate email module in lib/modules/email
    await Promise.all([
      this.templateService.renderToFile(
        'features/email/index.ts.ejs',
        `${emailPath}/index.ts`,
        context
      ),
      this.templateService.renderToFile(
        'features/email/email.module.ts.ejs',
        `${emailPath}/email.module.ts`,
        context
      ),
      this.templateService.renderToFile(
        'features/email/email.service.ts.ejs',
        `${emailPath}/email.service.ts`,
        context
      )
    ]);

    // Generate email templates in lib/email-templates
    await Promise.all([
      this.templateService.renderToFile(
        'features/email/templates/welcome.ts.ejs',
        `${emailTemplatesPath}/welcome.ts`,
        context
      ),
      this.templateService.renderToFile(
        'features/email/templates/reset-password.ts.ejs',
        `${emailTemplatesPath}/reset-password.ts`,
        context
      )
    ]);
  }
}
