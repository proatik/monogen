import { Injectable } from '@nestjs/common';
import * as fs from 'fs-extra';
import * as path from 'path';

@Injectable()
export class FileService {
  async createDirectory(dirPath: string): Promise<void> {
    await fs.ensureDir(dirPath);
  }

  async writeFile(filePath: string, content: string): Promise<void> {
    await fs.outputFile(filePath, content);
  }

  async copyFile(src: string, dest: string): Promise<void> {
    await fs.copy(src, dest);
  }

  async copyDirectory(src: string, dest: string): Promise<void> {
    await fs.copy(src, dest);
  }

  async exists(filePath: string): Promise<boolean> {
    return fs.pathExists(filePath);
  }

  async readFile(filePath: string): Promise<string> {
    return fs.readFile(filePath, 'utf-8');
  }

  async readJson<T>(filePath: string): Promise<T> {
    return fs.readJson(filePath);
  }

  async writeJson(filePath: string, data: unknown): Promise<void> {
    await fs.writeJson(filePath, data, { spaces: 2 });
  }

  async appendFile(filePath: string, content: string): Promise<void> {
    await fs.appendFile(filePath, content);
  }

  async remove(filePath: string): Promise<void> {
    await fs.remove(filePath);
  }

  join(...paths: string[]): string {
    return path.join(...paths);
  }

  resolve(...paths: string[]): string {
    return path.resolve(...paths);
  }

  dirname(filePath: string): string {
    return path.dirname(filePath);
  }

  basename(filePath: string, ext?: string): string {
    return path.basename(filePath, ext);
  }
}
