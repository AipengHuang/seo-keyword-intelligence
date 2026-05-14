import { parseCli, output, WorkspaceManager } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const scored = await ws.readData<{ keywords: any[]; grade_distribution: Record<string, number> }>('scored-keywords.json');
const pseo = await ws.readData<{ patterns: any[] }>('pseo-patterns.json');
const config = await ws.readData<{ domain: string; seed_keywords: string[] }>('config.json');
const competitors = await ws.readData<{ competitors: any[] }>('competitors.json');

if (!scored) {
  output({ status: 'error', message: 'Missing scored-keywords.json' });
  process.exit(1);
}

const quickWins = scored.keywords.filter((k: any) => k.quick_win);
const aGrade = scored.keywords.filter((k: any) => k.grade === 'A');
const bGrade = scored.keywords.filter((k: any) => k.grade === 'B');

const totalVolume = scored.keywords.reduce((sum: number, k: any) => sum + (k.volume || 0), 0);
const topVolume = [...aGrade, ...bGrade].reduce((sum: number, k: any) => sum + (k.volume || 0), 0);

const report = {
  generated_at: new Date().toISOString(),
  domain: config?.domain || 'unknown',
  seed_keywords: config?.seed_keywords || [],

  summary: {
    total_keywords_analyzed: scored.keywords.length,
    total_search_volume: totalVolume,
    grade_distribution: scored.grade_distribution,
    quick_wins_count: quickWins.length,
    top_opportunities_volume: topVolume,
    competitors_discovered: competitors?.competitors?.length || 0,
    pseo_patterns_found: pseo?.patterns?.length || 0,
  },

  top_opportunities: aGrade.slice(0, 20).map((k: any) => ({
    keyword: k.keyword,
    score: k.score,
    grade: k.grade,
    volume: k.volume,
    kd: k.kd,
    cpc: k.cpc,
    intent: k.intent,
    quick_win: k.quick_win,
    breakdown: k.breakdown,
  })),

  quick_wins: quickWins.slice(0, 15).map((k: any) => ({
    keyword: k.keyword,
    score: k.score,
    volume: k.volume,
    kd: k.kd,
    intent: k.intent,
  })),

  pseo_opportunities: (pseo?.patterns || []).slice(0, 10).map((p: any) => ({
    template: p.template,
    keyword_count: p.keywords.length,
    total_volume: p.total_volume,
    examples: p.keywords.slice(0, 5),
  })),

  content_roadmap: {
    month_1: quickWins.slice(0, 10).map((k: any) => k.keyword),
    month_2: bGrade.filter((k: any) => !k.quick_win).slice(0, 10).map((k: any) => k.keyword),
    month_3: aGrade.filter((k: any) => !k.quick_win).slice(0, 10).map((k: any) => k.keyword),
  },
};

await ws.writeData('report.json', report);

output({
  status: 'success',
  summary: `Strategy report generated. ${report.summary.total_keywords_analyzed} keywords analyzed, ${quickWins.length} quick wins, ${aGrade.length} A-grade opportunities, ${report.summary.pseo_patterns_found} PSEO patterns.`,
  files_written: ['report.json'],
  report_summary: report.summary,
  next_step: 'Analysis complete. Review report.json for full strategy details.',
});
