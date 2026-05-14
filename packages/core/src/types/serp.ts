export interface SerpOrganicResult {
  position: number;
  title: string;
  url: string;
  domain: string;
  snippet: string;
  is_featured_snippet?: boolean;
}

export interface SerpData {
  keyword: string;
  organic_results: SerpOrganicResult[];
  ads_count: number;
  people_also_ask: string[];
  related_searches: string[];
  featured_snippet_exists: boolean;
  featured_snippet_source_domain?: string;
  serp_features: string[];
}

export interface BacklinkData {
  domain: string;
  domain_rank: number;
  referring_domains: number;
  backlinks: number;
}
