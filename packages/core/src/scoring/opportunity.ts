import { normalize, normalizeInverse } from '../utils/normalize.ts';
import type { ScoreBreakdown, OpportunityScore } from '../types/scoring.ts';
import { SCORE_WEIGHTS } from '../types/scoring.ts';

export interface ScoringInput {
  cpc: number;
  ads_count: number;
  saas_in_serp_ratio: number;
  avg_top10_dr: number;
  has_ugc_in_top5: boolean;
  has_weak_in_top3: boolean;
  volume: number;
  trend_up: boolean;
  business_fit: number;
  kd: number;
  site_da: number;
}

export function calculateCommercialScore(cpc: number, adsCount: number, saasRatio: number): number {
  return Math.round(
    normalize(cpc, 0, 20) * 0.4 +
    normalize(adsCount, 0, 10) * 0.3 +
    normalize(saasRatio, 0, 1) * 0.3
  );
}

export function calculateWinabilityScore(avgDr: number, hasUgc: boolean, hasWeak: boolean): number {
  let score = normalizeInverse(avgDr, 0, 90);
  if (hasUgc) score = Math.min(100, score + 20);
  if (hasWeak) score = Math.min(100, score + 15);
  return Math.round(score);
}

export function calculateAuthorityMatch(kd: number, siteDa: number): number {
  return Math.round(Math.min(100, Math.max(0, 100 - (kd - siteDa) * 2)));
}

export function calculateOpportunityScore(input: ScoringInput): OpportunityScore {
  const breakdown: ScoreBreakdown = {
    commercial_value: calculateCommercialScore(input.cpc, input.ads_count, input.saas_in_serp_ratio),
    serp_winability: calculateWinabilityScore(input.avg_top10_dr, input.has_ugc_in_top5, input.has_weak_in_top3),
    volume_potential: Math.round(
      normalize(input.volume, 0, 10000) * 0.7 +
      (input.trend_up ? 100 : 50) * 0.3
    ),
    business_fit: Math.round(input.business_fit),
    authority_match: calculateAuthorityMatch(input.kd, input.site_da),
  };

  const score = Math.round(
    breakdown.commercial_value * SCORE_WEIGHTS.commercial_value +
    breakdown.serp_winability * SCORE_WEIGHTS.serp_winability +
    breakdown.volume_potential * SCORE_WEIGHTS.volume_potential +
    breakdown.business_fit * SCORE_WEIGHTS.business_fit +
    breakdown.authority_match * SCORE_WEIGHTS.authority_match
  );

  let grade: 'A' | 'B' | 'C' | 'D' | 'F';
  if (score >= 80) grade = 'A';
  else if (score >= 60) grade = 'B';
  else if (score >= 40) grade = 'C';
  else if (score >= 20) grade = 'D';
  else grade = 'F';

  const quick_win = breakdown.serp_winability >= 60 &&
    breakdown.commercial_value >= 40 &&
    input.kd < 40;

  return { score, grade, breakdown, quick_win };
}
