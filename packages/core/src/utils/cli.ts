import { parseArgs } from 'node:util';

export interface CliArgs {
  workspace: string;
  keywords?: string[];
  domain?: string;
  location?: number;
  language?: string;
  limit?: number;
  [key: string]: unknown;
}

export function parseCli(): CliArgs {
  const { values } = parseArgs({
    options: {
      workspace: { type: 'string', short: 'w' },
      keywords: { type: 'string', short: 'k' },
      domain: { type: 'string', short: 'd' },
      location: { type: 'string', short: 'l' },
      language: { type: 'string' },
      limit: { type: 'string' },
    },
    strict: false,
    allowPositionals: true,
  });

  if (!values.workspace) {
    console.error(JSON.stringify({ status: 'error', message: '--workspace is required' }));
    process.exit(1);
  }

  let keywords: string[] | undefined;
  if (values.keywords) {
    try {
      keywords = JSON.parse(values.keywords as string);
    } catch {
      keywords = [(values.keywords as string)];
    }
  }

  return {
    workspace: values.workspace as string,
    keywords,
    domain: values.domain as string | undefined,
    location: values.location ? Number(values.location) : 2840,
    language: (values.language as string) || 'en',
    limit: values.limit ? Number(values.limit) : undefined,
  };
}

export function output(data: Record<string, unknown>): void {
  console.log(JSON.stringify(data, null, 2));
}
