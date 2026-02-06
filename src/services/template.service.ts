import { Injectable } from '@nestjs/common';
import * as ejs from 'ejs';
import * as path from 'path';
import * as fs from 'fs-extra';

export interface TemplateContext {
  projectName: string;
  appName: string;
  description: string;
  database: string;
  features: string[];
  includeWeb: boolean;
  includeAuth: boolean;
  includeMfa: boolean;
  includeUser: boolean;
  includeRbac: boolean;
  includeEmail: boolean;
  includeRedis: boolean;
  includeQueue: boolean;
  includeScalar: boolean;
  includeAudit: boolean;
  includeHealth: boolean;
  isPostgres: boolean;
  isMongodb: boolean;
  versions: Record<string, string>;
}

@Injectable()
export class TemplateService {
  private templatesDir: string;

  constructor() {
    // Templates are in dist/templates after build
    this.templatesDir = path.join(__dirname, '..', 'templates');
  }

  async render(templatePath: string, context: TemplateContext): Promise<string> {
    const fullPath = path.join(this.templatesDir, templatePath);

    if (!(await fs.pathExists(fullPath))) {
      throw new Error(`Template not found: ${templatePath}`);
    }

    const template = await fs.readFile(fullPath, 'utf-8');
    return ejs.render(template, context, {
      filename: fullPath,
    });
  }

  async renderToFile(
    templatePath: string,
    outputPath: string,
    context: TemplateContext,
  ): Promise<void> {
    const content = await this.render(templatePath, context);
    await fs.outputFile(outputPath, content);
  }

  getTemplatesDir(): string {
    return this.templatesDir;
  }
}
