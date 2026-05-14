import { parseCli, output, WorkspaceManager, DataForSEOClient, SerpAPI, getCachedOrRun, dedupKeywords } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ seed_keywords: string[]; location_code: number; language_code: string }>('config.json');
if (!config) {
  output({ status: 'error', message: 'config.json not found' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'autosuggest.json', 3600, async () => {
  const client = new DataForSEOClient();
  const serp = new SerpAPI(client);
  const allSuggestions: string[] = [];

  for (const keyword of config.seed_keywords) {
    const data = await serp.autocomplete([keyword], config.location_code, config.language_code);
    for (const result of data) {
      if (!result?.items) continue;
      for (const item of result.items) {
        if (item.suggestion) allSuggestions.push(item.suggestion);
      }
    }
  }

  const deduped = dedupKeywords(allSuggestions);
  return { suggestions: deduped, source: 'google_autocomplete' };
});

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Found ${results.suggestions.length} autocomplete suggestions from ${config.seed_keywords.length} seed keywords`,
  files_written: ['autosuggest.json'],
  next_step: 'Run related-keywords.ts for semantic expansion',
});
