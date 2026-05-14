export interface KeywordData {
  keyword: string;
  volume: number;
  cpc: number;
  competition: number;
  trend: 'up' | 'stable' | 'down';
  monthly_searches?: number[];
}

export interface KeywordMetrics extends KeywordData {
  kd: number;
  intent: 'informational' | 'navigational' | 'commercial' | 'transactional';
  intent_subtype?: string;
}

export interface KeywordWithScore extends KeywordMetrics {
  opportunity_score: number;
  commercial_score: number;
  winability_score: number;
  business_fit_score: number;
  authority_match_score: number;
  quick_win: boolean;
  recommended_page_type?: string;
  expert_reason?: string;
}
