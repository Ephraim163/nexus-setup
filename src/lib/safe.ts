export function toStringArray(v: (string | undefined)[] | undefined): string[] {
  return (v ?? []).filter((x): x is string => typeof x === 'string');
}

export function toNumber(v: number | undefined | null): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

export function assertKey(k: string | undefined, fallback?: string): string {
  if (k && k.length) return k;
  if (fallback !== undefined) return fallback;
  throw new Error('Key is undefined');
}

export function toDate(v: string | number | Date | undefined): Date {
  if (v instanceof Date) return v;
  if (typeof v === 'string' || typeof v === 'number') {
    const d = new Date(v);
    return isNaN(d.getTime()) ? new Date() : d;
  }
  return new Date();
}

export function toLabel(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  try {
    return JSON.stringify(v);
  } catch {
    return '';
  }
}

