import { DataForSEOClient } from './client.ts';

export class LabsAPI {
  private client: DataForSEOClient;
  constructor(client: DataForSEOClient) {
    this.client = client;
  }

  async rankedKeywords(domain: string, locationCode: number = 2840, languageCode: string = 'en', limit: number = 500): Promise<any[]> {
    return this.client.post('/dataforseo_labs/google/ranked_keywords/live', [{
      target: domain,
      location_code: locationCode,
      language_code: languageCode,
      limit,
    }]);
  }

  async relatedKeywords(keyword: string, locationCode: number = 2840, languageCode: string = 'en', limit: number = 100): Promise<any[]> {
    return this.client.post('/dataforseo_labs/google/related_keywords/live', [{
      keyword,
      location_code: locationCode,
      language_code: languageCode,
      limit,
      depth: 2,
    }]);
  }

  async keywordSuggestions(keyword: string, locationCode: number = 2840, languageCode: string = 'en', limit: number = 100): Promise<any[]> {
    return this.client.post('/dataforseo_labs/google/keyword_suggestions/live', [{
      keyword,
      location_code: locationCode,
      language_code: languageCode,
      limit,
    }]);
  }

  async searchIntent(keywords: string[], languageCode: string = 'en'): Promise<any[]> {
    return this.client.post('/dataforseo_labs/google/search_intent/live', [{
      keywords,
      language_code: languageCode,
    }]);
  }

  async bulkKeywordDifficulty(keywords: string[], locationCode: number = 2840, languageCode: string = 'en'): Promise<any[]> {
    return this.client.post('/dataforseo_labs/google/bulk_keyword_difficulty/live', [{
      keywords,
      location_code: locationCode,
      language_code: languageCode,
    }]);
  }

  async keywordGap(target: string, competitors: string[], locationCode: number = 2840, languageCode: string = 'en'): Promise<any[]> {
    return this.client.post('/dataforseo_labs/google/domain_intersection/live', [{
      targets: {
        1: target,
        2: competitors[0],
      },
      location_code: locationCode,
      language_code: languageCode,
      limit: 200,
    }]);
  }
}
