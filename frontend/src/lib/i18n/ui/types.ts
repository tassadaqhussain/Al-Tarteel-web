/** Same shape as T with every string literal widened to `string`. */
export type Widen<T> = {
  [K in keyof T]: [T[K]] extends [string | undefined] ? T[K] extends string ? string : string | undefined : Widen<T[K]>;
};

/** Translation file for a locale: any subset of the English dictionary. */
export type DeepPartial<T> = {
  [K in keyof T]?: [T[K]] extends [string | undefined] ? string : DeepPartial<T[K]>;
};
