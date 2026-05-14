import { parseCli, output, WorkspaceManager, DataForSEOClient, LabsAPI, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ location_code: number; language_code: string }>('config.json');
const competitors = await ws.readData<{ competitors: { domain: string }[] }>('competitors.json');

if (!config || !competitors) {
  output({ status: 'error', message: 'Missing config.json or competitors.json' });
  process.exit(1);
}

const topCompetitors = competitors.competitors.slice(0, 5);
const limit = args.limit || 200;

const { data: results, fromCache } = await getCachedOrRun(ws, 'competitor-keywords.json', 3600, async () => {
  const client = new DataForSEOClient();
  const labs = new LabsAPI(client);
  const allKeywords: Record<string, { keyword: string; position: number; volume: number; cpc: number; traffic: number }[]> = {};

  for (const comp of topCompetitors) {
    const data = await labs.rankedKeywords(comp.domain, config.location_code, config.language_code, limit);
    const keywords = (data[0]?.items || []).map((item: any) => ({
      keyword: item.keyword_data?.keyword || '',
      position: item.ranked_serp_element?.serp_item?.rank_group || 0,
      volume: item.keyword_data?.keyword_info?.search_volume || 0,
      cpc: item.keyword_data?.keyword_info?.cpc || 0,
      traffic: item.ranked_serp_element?.serp_item?.estimated_paid_traffic_cost || 0,
    })).filter((k: any) => k.keyword);
    allKeywords[comp.domain] = keywords;
  }

  const totalKeywords = Object.values(allKeywords).reduce((sum, kws) => sum + kws.length, 0);
  return { by_competitor: allKeywords, total_keywords: totalKeywords };
});

const totalKws = results.total_keywords;
output({
  status: 'success',
  from_cache: fromCache,
  summary: `Extracted ${totalKws} keywords from ${topCompetitors.length} competitors`,
  files_written: ['competitor-keywords.json'],
  next_step: 'Run keyword-gap.ts to find keyword gap opportunities',
});
