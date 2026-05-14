import { parseCli, output, WorkspaceManager, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const scored = await ws.readData<{ keywords: { keyword: string; volume: number; score: number; grade: string }[] }>('scored-keywords.json');

if (!scored) {
  output({ status: 'error', message: 'Missing scored-keywords.json' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'pseo-patterns.json', 3600, async () => {
  const patterns = new Map<string, { template: string; keywords: string[]; total_volume: number }>();

  const modifiers = ['best', 'top', 'vs', 'alternative', 'review', 'how to', 'what is', 'for'];

  for (const kw of scored.keywords) {
    const lower = kw.keyword.toLowerCase();
    for (const mod of modifiers) {
      if (lower.startsWith(`${mod} `)) {
        const template = `${mod} [X]`;
        const existing = patterns.get(template) || { template, keywords: [], total_volume: 0 };
        existing.keywords.push(kw.keyword);
        existing.total_volume += kw.volume;
        patterns.set(template, existing);
        break;
      }
      if (lower.endsWith(` ${mod}`)) {
        const template = `[X] ${mod}`;
        const existing = patterns.get(template) || { template, keywords: [], total_volume: 0 };
        existing.keywords.push(kw.keyword);
        existing.total_volume += kw.volume;
        patterns.set(template, existing);
        break;
      }
      if (lower.includes(` ${mod} `)) {
        const parts = lower.split(` ${mod} `);
        if (parts.length === 2) {
          const template = `[X] ${mod} [Y]`;
          const existing = patterns.get(template) || { template, keywords: [], total_volume: 0 };
          existing.keywords.push(kw.keyword);
          existing.total_volume += kw.volume;
          patterns.set(template, existing);
        }
        break;
      }
    }
  }

  const validPatterns = [...patterns.values()]
    .filter(p => p.keywords.length >= 3)
    .sort((a, b) => b.keywords.length - a.keywords.length);

  return { patterns: validPatterns, total_patterns: validPatterns.length };
});

output({
  status: 'success',
  from_cache: fromCache,
  summary: `Detected ${results.total_patterns} PSEO patterns (${results.patterns[0]?.keywords.length || 0} keywords in top pattern: "${results.patterns[0]?.template || 'none'}")`,
  files_written: ['pseo-patterns.json'],
  next_step: 'Run export-report.ts to generate final strategy report',
});
