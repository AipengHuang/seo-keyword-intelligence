const NAVIGATIONAL_TERMS = new Set([
  'login', 'sign in', 'sign up', 'signup', 'log in', 'download',
  'app store', 'play store', 'customer service', 'phone number',
  'contact', 'support', 'help center',
]);

export function isNavigationalKeyword(keyword: string): boolean {
  const lower = keyword.toLowerCase();
  return NAVIGATIONAL_TERMS.has(lower) ||
    [...NAVIGATIONAL_TERMS].some(t => lower.endsWith(` ${t}`) || lower.startsWith(`${t} `));
}

export function isBrandKeyword(keyword: string, brandNames: string[]): boolean {
  const lower = keyword.toLowerCase();
  return brandNames.some(brand => lower.includes(brand.toLowerCase()));
}

export function isZeroValueKeyword(volume: number, cpc: number): boolean {
  return volume === 0 && cpc === 0;
}

export interface FilterOptions {
  brandNames?: string[];
  minVolume?: number;
  maxKd?: number;
}

export function filterKeywords<T extends { keyword: string; volume?: number; cpc?: number; kd?: number }>(
  keywords: T[],
  options: FilterOptions = {}
): T[] {
  return keywords.filter(kw => {
    if (isNavigationalKeyword(kw.keyword)) return false;
    if (options.brandNames && isBrandKeyword(kw.keyword, options.brandNames)) return false;
    if (kw.volume !== undefined && kw.cpc !== undefined && isZeroValueKeyword(kw.volume, kw.cpc)) return false;
    if (options.minVolume !== undefined && kw.volume !== undefined && kw.volume < options.minVolume) return false;
    if (options.maxKd !== undefined && kw.kd !== undefined && kw.kd > options.maxKd) return false;
    return true;
  });
}
