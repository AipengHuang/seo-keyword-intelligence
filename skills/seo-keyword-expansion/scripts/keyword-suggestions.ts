import { parseCli, output, WorkspaceManager, DataForSEOClient, LabsAPI, getCachedOrRun, dedupKeywords } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = await ws.readData<{ seed_keywords: string[]; location_code: number; language_code: string }>('config.json');
if (!config) {
  output({ status: 'error', message: 'config.json not found' });
  process.exit(1);
}

const { data: results, fromCache } = await getCachedOrRun(ws, 'suggestions.json', 3600, async () => {
  const allSuggestions: string[] = [];
  let isSubscriptionRequired = false;

  try {
    const client = new DataForSEOClient();
    const labs = new LabsAPI(client);

    for (const keyword of config.seed_keywords) {
      const data = await labs.keywordSuggestions(keyword, config.location_code, config.language_code, 50);
      for (const result of data) {
        if (!result?.items) continue;
        for (const item of result.items) {
          const kw = item.keyword;
          if (kw) allSuggestions.push(kw);
        }
      }
    }
  } catch (err: any) {
    const isPaymentRequired = err?.message?.includes('40200') || err?.message?.includes('Payment Required');
    if (isPaymentRequired) {
      console.error('Keyword Suggestions API not available (DataForSEO Labs subscription required). Skipping.');
      isSubscriptionRequired = true;
    } else {
      throw err;
    }
  }

  const deduped = dedupKeywords(allSuggestions);
  return { suggestions: deduped, source: 'dataforseo_labs_suggestions', subscription_required: isSubscriptionRequired };
});

const note = results.subscription_required ? ' (skipped — DataForSEO Labs subscription required)' : '';
output({
  status: 'success',
  from_cache: fromCache,
  summary: `Found ${results.suggestions.length} keyword suggestions${note}`,
  files_written: ['suggestions.json'],
  next_step: 'Run reddit-serp-mining.ts for community insights',
});
