/**
 * Overrides for an existing copy object (the older en/ur/ps/fa tables such as
 * `getReaderUiStrings`). Strings replace strings; a function becomes a
 * template whose `{0}`, `{1}`… are its arguments in order.
 */
export type CopyOverride<T> = T extends (...args: never[]) => unknown
  ? string
  : T extends string
    ? string
    : T extends readonly (infer U)[]
      ? CopyOverride<U>[]
      : T extends object
        ? { [K in keyof T]?: CopyOverride<T[K]> }
        : never;

export function overlayCopy<T>(base: T, over: unknown): T {
  if (over == null || over === '') return base;
  if (typeof base === 'function') {
    if (typeof over !== 'string') return base;
    return ((...args: unknown[]) =>
      over.replace(/\{(\d+)\}/g, (match, i: string) => {
        const value = args[Number(i)];
        return value == null ? match : String(value);
      })) as T;
  }
  if (typeof base === 'string') return (typeof over === 'string' ? over : base) as T;
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) return base;
    return base.map((item, i) => overlayCopy(item, over[i])) as T;
  }
  if (base && typeof base === 'object' && typeof over === 'object') {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const key of Object.keys(out)) {
      out[key] = overlayCopy(out[key], (over as Record<string, unknown>)[key]);
    }
    return out as T;
  }
  return base;
}
