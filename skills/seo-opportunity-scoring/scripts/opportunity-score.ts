import { parseCli, output, WorkspaceManager, calculateOpportunityScore, getCachedOrRun } from 'seo-skill-core';
import type { ScoringInput } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const filtered = await ws.readData<{ keywords: { keyword: string; volume: number; cpc: number; kd: number; intent: string; trend?: string }[] }>('filtered.json');
const serpDeep = await ws.readData<{ serp_data: Record<string, { ads_count: number; organic_results: { domain: string }[]; featured_snippet_exists: boolean }> }>('serp-deep.json');
const backlinks = await ws.readData<{ domain_data: Record<string, { domain_rank: number }> }>('backlinks.json');

if (!filtered) {
  output({ status: 'error', message: 'Missing filtered.json' });
  process.exit(1);
}

const siteDa = args.limit || 30;

const { data: results, fromCache } = await getCachedOrRun(ws, 'scored-keywords.json', 3600, async () => {
  const scored = filtered.keywords.map(kw => {
    const serpInfo = serpDeep?.serp_data[kw.keyword];
    const topDomains = serpInfo?.organic_results?.slice(0, 10) || [];

    const drValues = topDomains.map(d => backlinks?.domain_data[d.domain]?.domain_rank || 30);
    const avgDr = drValues.length ? drValues.reduce((a, b) => a + b, 0) / drValues.length : 50;

    const ugcDomains = ['reddit.com', 'quora.com', 'medium.com', 'stackoverflow.com', 'github.com'];
    const hasUgcInTop5 = topDomains.slice(0, 5).some(d => ugcDomains.some(u => d.domain?.includes(u)));
    const hasWeakInTop3 = drValues.slice(0, 3).some(dr => dr < 30);

    const saasInSerp = topDomains.filter(d => {
      const domain = d.domain || '';
      return domain.endsWith('.io') || domain.endsWith('.app') || domain.endsWith('.ai');
    }).length / Math.max(topDomains.length, 1);

    const businessFitMap: Record<string, number> = {
      transactional: 90,
      commercial: 80,
      informational: 50,
      navigational: 20,
    };

    const input: ScoringInput = {
      cpc: kw.cpc,
      ads_count: serpInfo?.ads_count || 0,
      saas_in_serp_ratio: saasInSerp,
      avg_top10_dr: avgDr,
      has_ugc_in_top5: hasUgcInTop5,
      has_weak_in_top3: hasWeakInTop3,
      volume: kw.volume,
      trend_up: kw.trend === 'up',
      business_fit: businessFitMap[kw.intent] || 50,
      kd: kw.kd,
      site_da: siteDa,
    };

    const score = calculateOpportunityScore(input);

    return {
      keyword: kw.keyword,
      volume: kw.volume,
      cpc: kw.cpc,
      kd: kw.kd,
      intent: kw.intent,
      ...score,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const gradeCounts = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  for (const kw of scored) {
    gradeCounts[kw.grade]++;
  }

  return { keywords: scored, total: scored.length, grade_distribution: gradeCounts };
});

const quickWins = results.keywords.filter((k: any) => k.quick_win).length;

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Scored ${results.total} keywords. Grade distribution: A=${results.grade_distribution.A}, B=${results.grade_distribution.B}, C=${results.grade_distribution.C}. Quick wins: ${quickWins}`,
  files_written: ['scored-keywords.json'],
  next_step: 'Opportunity scoring complete. Run seo-keyword-strategy next.',
});
