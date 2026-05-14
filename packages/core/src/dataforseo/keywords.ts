import { DataForSEOClient } from './client.ts';

export class KeywordsAPI {
  private client: DataForSEOClient;
  constructor(client: DataForSEOClient) {
    this.client = client;
  }

  async searchVolume(keywords: string[], locationCode: number = 2840, languageCode: string = 'en'): Promise<any[]> {
    return this.client.post('/keywords_data/google_ads/search_volume/live', [{
      keywords,
      location_code: locationCode,
      language_code: languageCode,
    }]);
  }
}
