import { mkdir, readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

export class WorkspaceManager {
  readonly dir: string;

  constructor(dir: string) {
    this.dir = dir;
  }

  async init(): Promise<void> {
    await mkdir(this.dir, { recursive: true });
  }

  async writeData(filename: string, data: unknown): Promise<void> {
    await this.init();
    const filePath = join(this.dir, filename);
    await writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  async readData<T = unknown>(filename: string): Promise<T | null> {
    try {
      const filePath = join(this.dir, filename);
      const content = await readFile(filePath, 'utf-8');
      return JSON.parse(content) as T;
    } catch {
      return null;
    }
  }

  async exists(filename: string): Promise<boolean> {
    try {
      await stat(join(this.dir, filename));
      return true;
    } catch {
      return false;
    }
  }

  async listFiles(): Promise<string[]> {
    try {
      return await readdir(this.dir);
    } catch {
      return [];
    }
  }
}
