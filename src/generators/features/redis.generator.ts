import { Injectable } from '@nestjs/common';

import { BaseGenerator, GeneratorOptions } from '../generator.interface';

import { TemplateService } from '../../services/template.service';
import { FileService } from '../../services/file.service';

@Injectable()
export class RedisGenerator extends BaseGenerator {
  readonly name = 'Redis Caching';

  constructor(
    private readonly templateService: TemplateService,
    private readonly fileService: FileService,
  ) {
    super();
  }

  async generate(options: GeneratorOptions): Promise<void> {
    const { projectPath, context } = options;

    if (!context.includeRedis) {
      return;
    }

    const libPath = this.getLibPath(projectPath);
    const redisPath = `${libPath}/modules/redis-cache`;

    // Create directory structure
    await this.fileService.createDirectory(redisPath);

    // Generate redis module in lib (shared module)
    await Promise.all([
      this.templateService.renderToFile(
        'features/redis/redis.module.ts.ejs',
        `${redisPath}/redis.module.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/redis/redis.service.ts.ejs',
        `${redisPath}/redis.service.ts`,
        context,
      ),
      this.templateService.renderToFile(
        'features/redis/index.ts.ejs',
        `${redisPath}/index.ts`,
        context,
      ),
    ]);
  }
}
