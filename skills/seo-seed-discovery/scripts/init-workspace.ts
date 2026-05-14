import { parseCli, output, WorkspaceManager } from 'seo-skill-core';

const args = parseCli();
const ws = new WorkspaceManager(args.workspace);

const config = {
  domain: args.domain || '',
  seed_keywords: args.keywords || [],
  location_code: args.location || 2840,
  language_code: args.language || 'en',
  created_at: new Date().toISOString(),
};

await ws.writeData('config.json', config);

output({
  status: 'success',
  summary: `Workspace initialized with ${config.seed_keywords.length} seed keywords for domain "${config.domain}"`,
  files_written: ['config.json'],
  next_step: 'Run serp-competitors.ts to discover SEO competitors',
});
