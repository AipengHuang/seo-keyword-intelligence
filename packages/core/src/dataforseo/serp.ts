import { DataForSEOClient } from './client.ts';

export class SerpAPI {
  private client: DataForSEOClient;
  constructor(client: DataForSEOClient) {
    this.client = client;
  }

  async organicSearch(keywords: string[], locationCode: number = 2840, languageCode: string = 'en'): Promise<any[]> {
    const results: any[] = [];
    for (const keyword of keywords) {
      const data = await this.client.post('/serp/google/organic/live/advanced', [{
        keyword,
        location_code: locationCode,
        language_code: languageCode,
        depth: 10,
        device: 'desktop',
      }]);
      results.push(...data);
    }
    return results;
  }

  async autocomplete(keywords: string[], locationCode: number = 2840, languageCode: string = 'en'): Promise<any[]> {
    const results: any[] = [];
    for (const keyword of keywords) {
      const data = await this.client.post('/serp/google/autocomplete/live/advanced', [{
        keyword,
        location_code: locationCode,
        language_code: languageCode,
      }]);
      results.push(...data);
    }
    return results;
  }
}
