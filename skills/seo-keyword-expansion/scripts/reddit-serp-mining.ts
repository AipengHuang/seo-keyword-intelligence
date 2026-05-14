import { parseCli, output, WorkspaceManager, DataForSEOClient, SerpAPI, getCachedOrRun } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ seed_keywords: string[]; location_code: number; language_code: string }>('config.json');
if (!config) {
  output({ status: 'error', message: 'config.json not found' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'reddit-insights.json', 3600, async () => {
  const insights: { keyword: string; title: string; url: string; snippet: string }[] = [];
  let isPaymentRequired = false;

  try {
    const client = new DataForSEOClient();
    const serp = new SerpAPI(client);
    const queries = config.seed_keywords.map(kw => `site:reddit.com ${kw}`);
    const data = await serp.organicSearch(queries, config.location_code, config.language_code);

    for (const result of data) {
      if (!result?.items) continue;
      for (const item of result.items) {
        if (item.type !== 'organic') continue;
        insights.push({
          keyword: result.keyword?.replace('site:reddit.com ', '') || '',
          title: item.title || '',
          url: item.url || '',
          snippet: item.description || '',
        });
      }
    }
  } catch (err: any) {
    const isCredit = err?.message?.includes('40200') || err?.message?.includes('Payment Required');
    if (isCredit) {
      console.error('Reddit SERP mining skipped: insufficient API credits or subscription required.');
      isPaymentRequired = true;
    } else {
      throw err;
    }
  }

  return {
    reddit_insights: insights,
    queries_searched: isPaymentRequired ? 0 : config.seed_keywords.length,
    subscription_required: isPaymentRequired,
  };
});

const note = results.subscription_required ? ' (skipped — API credits required)' : '';
output({
  status: 'success',
  from_cache: fromCache,
  summary: `Found ${results.reddit_insights.length} Reddit discussions across ${results.queries_searched} queries${note}`,
  files_written: ['reddit-insights.json'],
  next_step: 'Keyword expansion complete. Run seo-keyword-metrics next.',
});
