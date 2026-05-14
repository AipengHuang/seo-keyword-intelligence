import { parseCli, output, WorkspaceManager, dedupKeywords, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ domain: string }>('config.json');
const competitorKws = await ws.readData<{ by_competitor: Record<string, { keyword: string; position: number; volume: number; cpc: number }[]> }>('competitor-keywords.json');

if (!config || !competitorKws) {
  output({ status: 'error', message: 'Missing config.json or competitor-keywords.json' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'keyword-gap.json', 3600, async () => {
  const keywordMap = new Map<string, { keyword: string; found_in: string[]; best_position: number; volume: number; cpc: number }>();

  for (const [domain, keywords] of Object.entries(competitorKws.by_competitor)) {
    for (const kw of keywords) {
      const key = kw.keyword.toLowerCase();
      const existing = keywordMap.get(key);
      if (existing) {
        existing.found_in.push(domain);
        existing.best_position = Math.min(existing.best_position, kw.position);
        existing.volume = Math.max(existing.volume, kw.volume);
        existing.cpc = Math.max(existing.cpc, kw.cpc);
      } else {
        keywordMap.set(key, {
          keyword: kw.keyword,
          found_in: [domain],
          best_position: kw.position,
          volume: kw.volume,
          cpc: kw.cpc,
        });
      }
    }
  }

  const gapKeywords = [...keywordMap.values()]
    .sort((a, b) => b.found_in.length - a.found_in.length || b.volume - a.volume);

  const allKeywords = dedupKeywords([...keywordMap.keys()]);
  return { gap_keywords: gapKeywords.slice(0, 200), all_unique_keywords: allKeywords.length };
});

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Found ${results.gap_keywords.length} keyword gap opportunities from ${results.all_unique_keywords} unique competitor keywords`,
  files_written: ['keyword-gap.json'],
  next_step: 'Seed discovery complete. Run seo-keyword-expansion next.',
});
