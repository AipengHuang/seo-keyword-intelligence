import { parseCli, output, WorkspaceManager, DataForSEOClient, LabsAPI, getCachedOrRun, dedupKeywords } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ seed_keywords: string[]; location_code: number; language_code: string }>('config.json');
if (!config) {
  output({ status: 'error', message: 'config.json not found' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'related.json', 3600, async () => {
  const client = new DataForSEOClient();
  const labs = new LabsAPI(client);
  const allRelated: string[] = [];

  for (const keyword of config.seed_keywords) {
    const data = await labs.relatedKeywords(keyword, config.location_code, config.language_code, 50);
    for (const result of data) {
      if (!result?.items) continue;
      for (const item of result.items) {
        const mainKw = item.keyword_data?.keyword;
        if (mainKw) allRelated.push(mainKw);
        if (Array.isArray(item.related_keywords)) {
          allRelated.push(...item.related_keywords);
        }
      }
    }
  }

  const deduped = dedupKeywords(allRelated);
  return { related_keywords: deduped, source: 'dataforseo_labs_related' };
});

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Found ${results.related_keywords.length} related keywords`,
  files_written: ['related.json'],
  next_step: 'Run keyword-suggestions.ts for AI-powered suggestions',
});
