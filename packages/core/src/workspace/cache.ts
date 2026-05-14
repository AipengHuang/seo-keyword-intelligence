import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import type { WorkspaceManager } from './manager.ts';

export async function isCached(
  ws: WorkspaceManager,
  filename: string,
  ttlSeconds: number = 3600
): Promise<boolean> {
  try {
    const filePath = join(ws.dir, filename);
    const info = await stat(filePath);
    const ageMs = Date.now() - info.mtimeMs;
    return ageMs < ttlSeconds * 1000;
  } catch {
    return false;
  }
}

export async function getCachedOrRun<T>(
  ws: WorkspaceManager,
  filename: string,
  ttlSeconds: number,
  fn: () => Promise<T>
): Promise<{ data: T; fromCache: boolean }> {
  if (await isCached(ws, filename, ttlSeconds)) {
    const cached = await ws.readData<T>(filename);
    if (cached !== null) {
      return { data: cached, fromCache: true };
    }
  }
  const data = await fn();
  await ws.writeData(filename, data);
  return { data, fromCache: false };
}
