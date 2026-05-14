import { parseCli, output, WorkspaceManager, filterKeywords, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ domain: string }>('config.json');
const metrics = await ws.readData<{ keywords: Record<string, { keyword: string; volume: number; cpc: number; kd: number; intent: string }> }>('metrics.json');

if (!config || !metrics) {
  output({ status: 'error', message: 'Missing config.json or metrics.json' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'filtered.json', 3600, async () => {
  const keywordList = Object.values(metrics.keywords);

  const filtered = filterKeywords(keywordList, {
    brandNames: [config.domain.replace(/\.(com|io|org|net|co)$/, '')],
    minVolume: 10,
  });

  return {
    keywords: filtered,
    total_before: keywordList.length,
    total_after: filtered.length,
    removed: keywordList.length - filtered.length,
  };
});

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Filtered: ${results.total_before} → ${results.total_after} keywords (${results.removed} removed)`,
  files_written: ['filtered.json'],
  next_step: 'Run opportunity-score.ts to calculate scores',
});
