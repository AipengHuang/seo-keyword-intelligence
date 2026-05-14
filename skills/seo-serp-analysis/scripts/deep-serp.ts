import { parseCli, output, WorkspaceManager, DataForSEOClient, SerpAPI, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ location_code: number; language_code: string }>('config.json');
const metrics = await ws.readData<{ keywords: Record<string, { volume: number; kd: number; cpc: number }> }>('metrics.json');

if (!config || !metrics) {
  output({ status: 'error', message: 'Missing config.json or metrics.json' });
  process.exit(1);
}

const limit = args.limit || 30;
const topKeywords = Object.entries(metrics.keywords)
  .sort(([, a], [, b]) => (b.volume * (1 + b.cpc)) - (a.volume * (1 + a.cpc)))
  .slice(0, limit)
  .map(([keyword]) => keyword);

const { data: results, fromCache } = await getCachedOrRun(ws, 'serp-deep.json', 3600, async () => {
  const client = new DataForSEOClient();
  const serp = new SerpAPI(client);
  const serpData: Record<string, any> = {};

  const batchSize = 10;
  for (let i = 0; i < topKeywords.length; i += batchSize) {
    const batch = topKeywords.slice(i, i + batchSize);
    const data = await serp.organicSearch(batch, config.location_code, config.language_code);

    for (const result of data) {
      if (!result) continue;
      const keyword = result.keyword || '';
      const items = result.items || [];

      const organicResults = items
        .filter((item: any) => item.type === 'organic')
        .slice(0, 10)
        .map((item: any) => ({
          position: item.rank_group,
          domain: item.domain,
          title: item.title,
          url: item.url,
          snippet: item.description,
        }));

      const paa = items
        .filter((item: any) => item.type === 'people_also_ask')
        .flatMap((item: any) => item.items?.map((q: any) => q.title) || []);

      const relatedSearches = items
        .filter((item: any) => item.type === 'related_searches')
        .flatMap((item: any) => item.items?.map((r: any) => r.title) || []);

      const adsCount = items.filter((item: any) => item.type === 'paid').length;
      const featuredSnippet = items.find((item: any) => item.type === 'featured_snippet');

      const domains = organicResults.map((r: any) => r.domain);
      const uniqueDomains = [...new Set(domains)];

      serpData[keyword] = {
        keyword,
        organic_results: organicResults,
        ads_count: adsCount,
        people_also_ask: paa,
        related_searches: relatedSearches,
        featured_snippet_exists: !!featuredSnippet,
        featured_snippet_domain: featuredSnippet?.domain || null,
        unique_domains_in_top10: uniqueDomains,
        serp_features: detectSerpFeatures(items),
      };
    }
  }

  return { serp_data: serpData, keywords_analyzed: Object.keys(serpData).length };
});

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Deep SERP analysis complete for ${results.keywords_analyzed} keywords`,
  files_written: ['serp-deep.json'],
  next_step: 'Run backlink-check.ts for domain authority data',
});

function detectSerpFeatures(items: any[]): string[] {
  const features = new Set<string>();
  for (const item of items) {
    if (item.type === 'featured_snippet') features.add('featured_snippet');
    if (item.type === 'people_also_ask') features.add('people_also_ask');
    if (item.type === 'related_searches') features.add('related_searches');
    if (item.type === 'paid') features.add('ads');
    if (item.type === 'local_pack') features.add('local_pack');
    if (item.type === 'knowledge_graph') features.add('knowledge_graph');
    if (item.type === 'video') features.add('video');
    if (item.type === 'images') features.add('images');
    if (item.type === 'shopping') features.add('shopping');
  }
  return [...features];
}
