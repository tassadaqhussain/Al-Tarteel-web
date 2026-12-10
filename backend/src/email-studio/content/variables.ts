/** Personalization variables. Each one is backed by a stored value; nothing is invented. */
export const VARIABLES = [
  { name: 'first_name', label: 'First name', fallback: 'there', sample: 'Amina' },
  { name: 'full_name', label: 'Full name', fallback: 'there', sample: 'Amina Yusuf' },
  { name: 'email', label: 'Email address', fallback: '', sample: 'amina@example.com' },
  { name: 'registration_date', label: 'Registration date', fallback: 'recently', sample: '4 March 2026' },
  { name: 'last_active_date', label: 'Last active date', fallback: 'recently', sample: '1 December 2026' },
  { name: 'reading_progress', label: 'Reading position', fallback: 'the beginning', sample: 'Al-Kahf, ayah 10' },
  { name: 'hifz_progress', label: 'Hifz practice', fallback: 'no practice recorded yet', sample: '24 ayahs practised, 91% average accuracy' },
  { name: 'continue_reading_url', label: 'Continue reading link', fallback: 'https://quranpilot.com/surahs', sample: 'https://quranpilot.com/surah/18' },
  { name: 'unsubscribe_url', label: 'Unsubscribe link', fallback: 'https://quranpilot.com', sample: 'https://quranpilot.com/unsubscribe-preview' },
  { name: 'website_url', label: 'Website link', fallback: 'https://quranpilot.com', sample: 'https://quranpilot.com' },
] as const;

export type VariableName = (typeof VARIABLES)[number]['name'];
export type VariableValues = Partial<Record<VariableName, string>>;

const PATTERN = /\{\{\s*([a-zA-Z0-9_]+)\s*(?:\|([^{}]*))?\}\}/g;
const BY_NAME = new Map<string, (typeof VARIABLES)[number]>(VARIABLES.map((v) => [v.name, v]));

export function sampleValues(): VariableValues {
  return Object.fromEntries(VARIABLES.map((v) => [v.name, v.sample]));
}

export function usedVariables(...texts: string[]): { used: string[]; unknown: string[]; malformed: boolean } {
  const used = new Set<string>();
  const unknown = new Set<string>();
  let malformed = false;
  for (const text of texts) {
    for (const match of text.matchAll(PATTERN)) {
      (BY_NAME.has(match[1]) ? used : unknown).add(match[1]);
    }
    if (/\{\{|\}\}/.test(text.replace(PATTERN, ''))) malformed = true;
  }
  return { used: [...used], unknown: [...unknown], malformed };
}

/**
 * Single pass, so a value that itself contains "{{...}}" is never expanded.
 * `escape` applies to stored values; template fallbacks are already escaped.
 */
export function fillVariables(text: string, values: VariableValues, escape: (v: string) => string = (v) => v): string {
  return text.replace(PATTERN, (whole, name: string, fallback?: string) => {
    const def = BY_NAME.get(name);
    if (!def) return whole;
    const value = values[def.name]?.trim();
    if (value) return escape(value);
    return fallback?.trim() ?? escape(def.fallback);
  });
}
