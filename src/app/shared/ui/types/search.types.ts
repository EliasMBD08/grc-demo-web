export type SearchBy<T> = keyof T | ((opt: T) => string);

export const DEFAULT_SEARCH_FIELD = 'label' as const;

export function matchesSearch<T>(
  opt: T,
  term: string,
  by: SearchBy<T>,
): boolean {
  if (!term) return true;
  const raw = typeof by === 'function'
    ? (by as (opt: T) => string)(opt)
    : (opt as any)[by as keyof T];
  return String(raw ?? '').toLowerCase().includes(term.toLowerCase().trim());
}
