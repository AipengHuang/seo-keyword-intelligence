import { parseCli, output, WorkspaceManager, DataForSEOClient, LabsAPI, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ language_code: string }>('config.json');
const pool = await ws.readData<{ keywords: string[] }>('candidate-pool.json');

if (!config || !pool) {
  output({ status: 'error', message: 'Missing config.json or candidate-pool.json' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'intent.json', 3600, async () => {
  const intentData: Record<string, { intent: string; probability: number }> = {};
  let isPaymentRequired = false;

  try {
    const client = new DataForSEOClient();
    const labs = new LabsAPI(client);

    const batchSize = 1000;
    for (let i = 0; i < pool.keywords.length; i += batchSize) {
      const batch = pool.keywords.slice(i, i + batchSize);
      const data = await labs.searchIntent(batch, config.language_code);
      for (const result of data) {
        if (!result?.items) continue;
        for (const item of result.items) {
          if (item.keyword) {
            intentData[item.keyword] = {
              intent: item.keyword_intent?.label || 'informational',
              probability: item.keyword_intent?.probability || 0,
            };
          }
        }
      }
    }
  } catch (err: any) {
    const isCredit = err?.message?.includes('40200') || err?.message?.includes('Payment Required');
    if (isCredit) {
      console.error('Search Intent API skipped: insufficient API credits. Using default intent "informational".');
      isPaymentRequired = true;
    } else {
      throw err;
    }
  }

  return { intent_data: intentData, total_keywords: Object.keys(intentData).length, subscription_required: isPaymentRequired };
});

// Merge volume + kd + intent → metrics.json regardless of whether intent was available
const volume = await ws.readData<{ volume_data: Record<string, { volume: number; cpc: number; competition: number; monthly_searches: number[] }> }>('volume.json');
const kd = await ws.readData<{ kd_data: Record<string, number> }>('kd.json');

if (volume && kd) {
  const merged: Record<string, unknown> = {};
  for (const keyword of pool.keywords) {
    const v = volume.volume_data[keyword];
    const k = kd.kd_data[keyword];
    const i = results.intent_data[keyword];
    if (!v) continue;
    merged[keyword] = {
      keyword,
      volume: v.volume,
      cpc: v.cpc,
      competition: v.competition,
      monthly_searches: v.monthly_searches,
      kd: k ?? 0,
      intent: i?.intent || 'informational',
      trend: detectTrend(v.monthly_searches),
    };
  }
  await ws.writeData('metrics.json', { keywords: merged, total: Object.keys(merged).length });
}

const note = results.subscription_required ? ' (intent defaulted to "informational" — API credits required)' : '';
output({
  status: 'success',
  from_cache: fromCache,
  summary: `Classified intent for ${results.total_keywords} keywords. metrics.json created.${note}`,
  files_written: ['intent.json', 'metrics.json'],
  next_step: 'Keyword metrics complete. Run seo-serp-analysis next.',
});

function detectTrend(monthly: number[]): 'up' | 'stable' | 'down' {
  if (!monthly || monthly.length < 4) return 'stable';
  const recent = monthly.slice(-3).reduce((a, b) => a + b, 0) / 3;
  const older = monthly.slice(-6, -3).reduce((a, b) => a + b, 0) / 3;
  if (older === 0) return 'stable';
  const change = (recent - older) / older;
  if (change > 0.15) return 'up';
  if (change < -0.15) return 'down';
  return 'stable';
}
