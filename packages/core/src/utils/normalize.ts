export function normalize(value: number, min: number, max: number): number {
  if (max === min) return 50;
  const clamped = Math.max(min, Math.min(max, value));
  return Math.round(((clamped - min) / (max - min)) * 100);
}

export function normalizeInverse(value: number, min: number, max: number): number {
  return 100 - normalize(value, min, max);
}
