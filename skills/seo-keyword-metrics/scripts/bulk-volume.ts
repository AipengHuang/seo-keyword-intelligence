import { parseCli, output, WorkspaceManager, DataForSEOClient, KeywordsAPI, getCachedOrRun, dedupKeywords } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ location_code: number; language_code: string }>('config.json');
if (!config) {
  output({ status: 'error', message: 'config.json not found' });
  process.exit(1);
}

const pool = await loadCandidatePool(ws);
if (!pool.length) {
  output({ status: 'error', message: 'No candidate keywords found. Run seo-keyword-expansion first.' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'volume.json', 3600, async () => {
  const client = new DataForSEOClient();
  const kwApi = new KeywordsAPI(client);
  const volumeData: Record<string, { volume: number; cpc: number; competition: number; monthly_searches: number[] }> = {};

  const batchSize = 700;
  for (let i = 0; i < pool.length; i += batchSize) {
    const batch = pool.slice(i, i + batchSize);
    const data = await kwApi.searchVolume(batch, config.location_code, config.language_code);
    for (const item of data) {
      if (!item?.keyword) continue;
      volumeData[item.keyword] = {
        volume: item.search_volume || 0,
        cpc: item.cpc || 0,
        competition: item.competition || 0,
        monthly_searches: item.monthly_searches?.map((m: any) => m.search_volume) || [],
      };
    }
  }

  return { volume_data: volumeData, total_keywords: Object.keys(volumeData).length };
});

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Got volume data for ${results.total_keywords} keywords`,
  files_written: ['volume.json'],
  next_step: 'Run bulk-kd.ts for keyword difficulty scores',
});

async function loadCandidatePool(ws: WorkspaceManager): Promise<string[]> {
  const existing = await ws.readData<{ keywords: string[] }>('candidate-pool.json');
  if (existing) return existing.keywords;

  const sources = ['autosuggest.json', 'related.json', 'suggestions.json', 'keyword-gap.json'];
  const all: string[] = [];

  for (const source of sources) {
    const data = await ws.readData<any>(source);
    if (!data) continue;
    if (data.suggestions) all.push(...data.suggestions);
    if (data.related_keywords) all.push(...data.related_keywords);
    if (data.gap_keywords) all.push(...data.gap_keywords.map((k: any) => k.keyword));
  }

  const deduped = dedupKeywords(all);
  await ws.writeData('candidate-pool.json', { keywords: deduped, total: deduped.length });
  return deduped;
}
