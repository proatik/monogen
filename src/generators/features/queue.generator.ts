import { Injectable } from '@nestjs/common';
import { BaseGenerator, GeneratorOptions } from '../generator.interface';
import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class QueueGenerator extends BaseGenerator {
  readonly name = 'Job Queues';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeQueue) {
      return;
    }

    const libPath = this.getLibPath(projectPath);

    await Promise.all([
      this.fileService.createDirectory(`${libPath}/modules/queue`),
      this.fileService.createDirectory(`${libPath}/modules/queue/processors`),
    ]);

    await Promise.all([
      this.templateService.renderToFile(
        'features/queue/queue.module.ts.ejs',
        `${libPath}/modules/queue/queue.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/queue/queue.service.ts.ejs',
        `${libPath}/modules/queue/queue.service.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/queue/index.ts.ejs',
        `${libPath}/modules/queue/index.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/queue/processors/example.processor.ts.ejs',
        `${libPath}/modules/queue/processors/example.processor.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/queue/processors/index.ts.ejs',
        `${libPath}/modules/queue/processors/index.ts`,
        context,
      ),
    ]);
  }
}
