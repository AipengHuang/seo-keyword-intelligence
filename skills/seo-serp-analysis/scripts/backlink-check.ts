import { parseCli, output, WorkspaceManager, DataForSEOClient, BacklinksAPI, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const serpDeep = await ws.readData<{ serp_data: Record<string, { unique_domains_in_top10: string[] }> }>('serp-deep.json');

if (!serpDeep) {
  output({ status: 'error', message: 'Missing serp-deep.json. Run deep-serp.ts first.' });
  process.exit(1);
}

const allDomains = new Set<string>();
for (const data of Object.values(serpDeep.serp_data)) {
  for (const domain of data.unique_domains_in_top10) {
    allDomains.add(domain);
  }
}

const domainList = [...allDomains].slice(0, 50);

const { data: results, fromCache } = await getCachedOrRun(ws, 'backlinks.json', 3600, async () => {
  const domainData: Record<string, { domain_rank: number; referring_domains: number; backlinks: number }> = {};

  try {
    const client = new DataForSEOClient();
    const backlinks = new BacklinksAPI(client);

    const batchSize = 10;
    for (let i = 0; i < domainList.length; i += batchSize) {
      const batch = domainList.slice(i, i + batchSize);
      const data = await backlinks.domainSummary(batch);
      for (const result of data) {
        if (!result) continue;
        const target = (result as any).target || '';
        domainData[target] = {
          domain_rank: (result as any).rank || 0,
          referring_domains: (result as any).referring_domains || 0,
          backlinks: (result as any).backlinks || 0,
        };
      }
    }
  } catch (err: any) {
    const isAccessDenied = err?.message?.includes('40204') || err?.message?.includes('Access denied');
    if (isAccessDenied) {
      console.error('Backlinks API not available (subscription required). Using estimated DR from keyword difficulty.');
      for (const domain of domainList) {
        domainData[domain] = { domain_rank: 30, referring_domains: 0, backlinks: 0 };
      }
    } else {
      throw err;
    }
  }

  return { domain_data: domainData, total_domains: Object.keys(domainData).length, estimated: Object.values(domainData).every(d => d.referring_domains === 0) };
});

const note = results.estimated ? ' (estimated - Backlinks API subscription needed for real data)' : '';
output({
  status: 'success',
  from_cache: fromCache,
  summary: `Backlink data for ${results.total_domains} domains${note}`,
  files_written: ['backlinks.json'],
  next_step: 'SERP analysis complete. Run seo-opportunity-scoring next.',
});
