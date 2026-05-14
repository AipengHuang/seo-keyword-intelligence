import { DataForSEOClient } from './client.ts';

export class BacklinksAPI {
  private client: DataForSEOClient;
  constructor(client: DataForSEOClient) {
    this.client = client;
  }

  async domainSummary(targets: string[]): Promise<any[]> {
    const tasks = targets.map(target => ({ target }));
    return this.client.post('/backlinks/domain_pages_summary/live', tasks);
  }
}
