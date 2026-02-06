import { Injectable } from '@nestjs/common';
import { BaseGenerator, GeneratorOptions } from '../generator.interface';
import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class PackagesGenerator extends BaseGenerator {
  readonly name = 'Packages';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;
    const packagesPath = this.getPackagesPath(projectPath);

    // Create validation package
    await this.generateValidationPackage(packagesPath, context);

    // Create eslint-config package
    await this.generateEslintConfigPackage(packagesPath, context);

    // Create shared package
    await this.generateSharedPackage(packagesPath, context);
  }

  private async generateValidationPackage(
    packagesPath: string,
    context: Parameters<TemplateService['render']>[1],
  ): Promise<void> {
    const validationPath = `${packagesPath}/validation`;

    await Promise.all([
      this.fileService.createDirectory(`${validationPath}/src/enums`),
      this.fileService.createDirectory(`${validationPath}/src/schemas/common`),
      this.fileService.createDirectory(`${validationPath}/src/schemas/auth`),
      this.fileService.createDirectory(`${validationPath}/src/types`),
      this.fileService.createDirectory(`${validationPath}/src/utils`),
    ]);

    await Promise.all([
      this.templateService.renderToFile(
        'packages/validation/package.json.ejs',
        `${validationPath}/package.json`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/tsconfig.json.ejs',
        `${validationPath}/tsconfig.json`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/tsup.config.ts.ejs',
        `${validationPath}/tsup.config.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/index.ts.ejs',
        `${validationPath}/src/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/enums/index.ts.ejs',
        `${validationPath}/src/enums/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/enums/core.enum.ts.ejs',
        `${validationPath}/src/enums/core.enum.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/index.ts.ejs',
        `${validationPath}/src/schemas/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/common/pagination.schema.ts.ejs',
        `${validationPath}/src/schemas/common/pagination.schema.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/schemas/common/index.ts.ejs',
        `${validationPath}/src/schemas/common/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/types/index.ts.ejs',
        `${validationPath}/src/types/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/validation/src/utils/index.ts.ejs',
        `${validationPath}/src/utils/index.ts`,
        context,
      ),
    ]);
  }

  private async generateEslintConfigPackage(
    packagesPath: string,
    context: Parameters<TemplateService['render']>[1],
  ): Promise<void> {
    const eslintPath = `${packagesPath}/eslint-config`;

    await this.fileService.createDirectory(`${eslintPath}/src`);

    await Promise.all([
      this.templateService.renderToFile(
        'packages/eslint-config/package.json.ejs',
        `${eslintPath}/package.json`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/eslint-config/src/base.mjs.ejs',
        `${eslintPath}/src/base.mjs`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/eslint-config/src/nestjs.mjs.ejs',
        `${eslintPath}/src/nestjs.mjs`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/eslint-config/src/nextjs.mjs.ejs',
        `${eslintPath}/src/nextjs.mjs`,
        context,
      ),
    ]);
  }

  private async generateSharedPackage(
    packagesPath: string,
    context: Parameters<TemplateService['render']>[1],
  ): Promise<void> {
    const sharedPath = `${packagesPath}/shared`;

    await this.fileService.createDirectory(`${sharedPath}/src`);

    await Promise.all([
      this.templateService.renderToFile(
        'packages/shared/package.json.ejs',
        `${sharedPath}/package.json`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/shared/tsconfig.json.ejs',
        `${sharedPath}/tsconfig.json`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/shared/tsup.config.ts.ejs',
        `${sharedPath}/tsup.config.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'packages/shared/src/index.ts.ejs',
        `${sharedPath}/src/index.ts`,
        context,
      ),
    ]);
  }
}
