export function sanitizeKeyword(keyword: string): string {
  return keyword
    .toLowerCase()
    .trim()
    .replace(/[,;|!@#$%^&*(){}[\]<>+=~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isValidKeyword(keyword: string): boolean {
  if (!keyword || keyword.length < 2 || keyword.length > 80) return false;
  if (/^\d+$/.test(keyword)) return false;
  return true;
}

export function dedupKeywords(keywords: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const kw of keywords) {
    const normalized = sanitizeKeyword(kw);
    if (isValidKeyword(normalized) && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result;
}
