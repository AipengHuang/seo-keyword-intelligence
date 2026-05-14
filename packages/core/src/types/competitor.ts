export interface Competitor {
  domain: string;
  appearances: number;
  domain_rank?: number;
  total_organic_keywords?: number;
  traffic_estimate?: number;
  discovery_method: 'serp_frequency' | 'user_provided';
}

export interface CompetitorKeyword {
  keyword: string;
  position: number;
  traffic_estimate: number;
  volume: number;
  cpc: number;
  is_quick_win: boolean;
}
