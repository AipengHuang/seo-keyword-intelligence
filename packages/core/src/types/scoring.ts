export interface ScoreBreakdown {
  commercial_value: number;
  serp_winability: number;
  volume_potential: number;
  business_fit: number;
  authority_match: number;
}

export interface OpportunityScore {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  breakdown: ScoreBreakdown;
  quick_win: boolean;
}

export const SCORE_WEIGHTS = {
  commercial_value: 0.30,
  serp_winability: 0.25,
  volume_potential: 0.20,
  business_fit: 0.15,
  authority_match: 0.10,
} as const;
