import { Injectable } from '@nestjs/common';
import { BaseGenerator, GeneratorOptions } from '../generator.interface';
import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class MonorepoGenerator extends BaseGenerator {
  readonly name = 'Monorepo';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    await this.fileService.createDirectory(projectPath);

    await Promise.all([
      this.templateService.renderToFile(
        'base/package.json.ejs',
        `${projectPath}/package.json`,
        context,
      ),
      this.templateService.renderToFile(
        'base/turbo.json.ejs',
        `${projectPath}/turbo.json`,
        context,
      ),
      this.templateService.renderToFile(
        'base/tsconfig.json.ejs',
        `${projectPath}/tsconfig.json`,
        context,
      ),
      this.templateService.renderToFile(
        'base/bunfig.toml.ejs',
        `${projectPath}/bunfig.toml`,
        context,
      ),
      this.templateService.renderToFile(
        'base/eslint.config.mjs.ejs',
        `${projectPath}/eslint.config.mjs`,
        context,
      ),
      this.templateService.renderToFile(
        'base/prettier.config.js.ejs',
        `${projectPath}/prettier.config.js`,
        context,
      ),
      this.templateService.renderToFile(
        'base/docker-compose.yml.ejs',
        `${projectPath}/docker-compose.yml`,
        context,
      ),
      this.templateService.renderToFile(
        'base/.gitignore.ejs',
        `${projectPath}/.gitignore`,
        context,
      ),
      this.templateService.renderToFile(
        'base/README.md.ejs',
        `${projectPath}/README.md`,
        context,
      ),
    ]);
  }
}
