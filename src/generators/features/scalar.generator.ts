import { Injectable } from '@nestjs/common';
import { BaseGenerator, GeneratorOptions } from '../generator.interface';
import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class ScalarGenerator extends BaseGenerator {
  readonly name = 'API Documentation';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeScalar) {
      return;
    }

    const libPath = this.getLibPath(projectPath);

    await this.fileService.createDirectory(`${libPath}/swagger`);

    await Promise.all([
      this.templateService.renderToFile(
        'features/scalar/swagger.setup.ts.ejs',
        `${libPath}/swagger/swagger.setup.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/scalar/index.ts.ejs',
        `${libPath}/swagger/index.ts`,
        context,
      ),
    ]);
  }
}
