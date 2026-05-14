import { parseCli, output, WorkspaceManager, DataForSEOClient, SerpAPI, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ seed_keywords: string[]; location_code: number; language_code: string; domain: string }>('config.json');
if (!config) {
  output({ status: 'error', message: 'config.json not found. Run init-workspace.ts first.' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'competitors.json', 3600, async () => {
  const client = new DataForSEOClient();
  const serp = new SerpAPI(client);
  const serpResults = await serp.organicSearch(config.seed_keywords, config.location_code, config.language_code);

  const domainFrequency = new Map<string, number>();
  const domainData = new Map<string, { positions: number[]; keywords: string[] }>();

  for (const result of serpResults) {
    if (!result?.items) continue;
    const keyword = result.keyword || '';
    for (const item of result.items) {
      if (item.type !== 'organic') continue;
      const domain = item.domain || '';
      if (!domain || domain === config.domain) continue;
      domainFrequency.set(domain, (domainFrequency.get(domain) || 0) + 1);
      const existing = domainData.get(domain) || { positions: [], keywords: [] };
      existing.positions.push(item.rank_group || 0);
      existing.keywords.push(keyword);
      domainData.set(domain, existing);
    }
  }

  const competitors = [...domainFrequency.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([domain, appearances]) => {
      const data = domainData.get(domain)!;
      return {
        domain,
        appearances,
        avg_position: Math.round(data.positions.reduce((a, b) => a + b, 0) / data.positions.length * 10) / 10,
        keywords_found: data.keywords,
        discovery_method: 'serp_frequency' as const,
      };
    });

  return { competitors, seed_keywords_used: config.seed_keywords, total_serp_results: serpResults.length };
});

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Discovered ${results.competitors.length} SEO competitors. Top: ${results.competitors[0]?.domain || 'none'} (${results.competitors[0]?.appearances || 0} appearances)`,
  files_written: ['competitors.json'],
  next_step: 'Run competitor-keywords.ts to extract competitor organic keywords',
});
