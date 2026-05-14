import { parseCli, output, WorkspaceManager, DataForSEOClient, LabsAPI, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ location_code: number; language_code: string }>('config.json');
const pool = await ws.readData<{ keywords: string[] }>('candidate-pool.json');

if (!config || !pool) {
  output({ status: 'error', message: 'Missing config.json or candidate-pool.json' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'kd.json', 3600, async () => {
  const client = new DataForSEOClient();
  const labs = new LabsAPI(client);
  const kdData: Record<string, number> = {};

  const batchSize = 1000;
  for (let i = 0; i < pool.keywords.length; i += batchSize) {
    const batch = pool.keywords.slice(i, i + batchSize);
    const data = await labs.bulkKeywordDifficulty(batch, config.location_code, config.language_code);
    for (const result of data) {
      if (!result?.items) continue;
      for (const item of result.items) {
        if (item.keyword) {
          kdData[item.keyword] = item.keyword_difficulty ?? 0;
        }
      }
    }
  }

  return { kd_data: kdData, total_keywords: Object.keys(kdData).length };
});

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Got KD scores for ${results.total_keywords} keywords`,
  files_written: ['kd.json'],
  next_step: 'Run search-intent.ts for intent classification',
});
