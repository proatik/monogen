import { Injectable } from '@nestjs/common';
import { BaseGenerator, GeneratorOptions } from '../generator.interface';
import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class WebGenerator extends BaseGenerator {
  readonly name = 'Web';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeWeb) {
      return;
    }

    const frontendPath = this.getFrontendPath(projectPath);

    // Create directory structure
    await Promise.all([
      this.fileService.createDirectory(`${frontendPath}/src/app`),
      this.fileService.createDirectory(`${frontendPath}/src/components/ui`),
      this.fileService.createDirectory(`${frontendPath}/src/lib`),
      this.fileService.createDirectory(`${frontendPath}/public`),
    ]);

    // Generate root frontend files
    await Promise.all([
      this.templateService.renderToFile(
        'apps/frontend/package.json.ejs',
        `${frontendPath}/package.json`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/frontend/next.config.ts.ejs',
        `${frontendPath}/next.config.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/frontend/tsconfig.json.ejs',
        `${frontendPath}/tsconfig.json`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/frontend/postcss.config.mjs.ejs',
        `${frontendPath}/postcss.config.mjs`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/frontend/components.json.ejs',
        `${frontendPath}/components.json`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/frontend/README.md.ejs',
        `${frontendPath}/README.md`,
        context,
      ),
    ]);

    // Generate app files
    await Promise.all([
      this.templateService.renderToFile(
        'apps/frontend/src/app/layout.tsx.ejs',
        `${frontendPath}/src/app/layout.tsx`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/frontend/src/app/page.tsx.ejs',
        `${frontendPath}/src/app/page.tsx`,
        context,
      ),
      this.templateService.renderToFile(
        'apps/frontend/src/app/globals.css.ejs',
        `${frontendPath}/src/app/globals.css`,
        context,
      ),
    ]);

    // Generate lib utilities
    await Promise.all([
      this.templateService.renderToFile(
        'apps/frontend/src/lib/utils.ts.ejs',
        `${frontendPath}/src/lib/utils.ts`,
        context,
      ),
    ]);

    // Generate basic UI components
    await Promise.all([
      this.templateService.renderToFile(
        'apps/frontend/src/components/ui/button.tsx.ejs',
        `${frontendPath}/src/components/ui/button.tsx`,
        context,
      ),
    ]);
  }
}
