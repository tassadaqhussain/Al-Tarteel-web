'use client';

import { useEffect, useState } from 'react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { quranApi } from '@/lib/api';
import { LOCALE_TEXT_TRANSLATION_SLUG } from '@/lib/i18n/locale-translation-slugs';
import { cn } from '@/lib/utils';
import { useCollectionStore, type TranslationChoice } from '@/stores/collectionStore';
import { useCollection } from './CollectionProvider';

type Option = TranslationChoice & { label: string };

const PRIMARY: Option[] = [
  { slug: LOCALE_TEXT_TRANSLATION_SLUG.en, language: 'en', label: 'English' },
  { slug: LOCALE_TEXT_TRANSLATION_SLUG.ur, language: 'ur', label: 'اردو' },
];

let cache: Promise<Option[]> | null = null;

function languageName(code: string) {
  try {
    return new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Every translation the Quran database serves, labelled with its translator. */
function loadOptions() {
  cache ??= quranApi
    .translators()
    .then((list) =>
      (list as unknown as { slug: string; name: string; languageCode: string }[])
        .filter((t) => t.slug !== 'transliteration')
        .map((t) => ({ slug: t.slug, language: t.languageCode, label: `${languageName(t.languageCode)} · ${t.name.trim()}` }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    )
    .catch(() => {
      cache = null;
      return [] as Option[];
    });
  return cache;
}

export function useTranslationChoice(): TranslationChoice {
  const { locale, translationSlug } = useCollection();
  const mounted = useMounted();
  const chosen = useCollectionStore((s) => s.translation[locale]);
  return mounted && chosen ? chosen : { slug: translationSlug, language: locale };
}

function useTranslationOptions() {
  const [options, setOptions] = useState<Option[]>([]);
  useEffect(() => {
    let live = true;
    void loadOptions().then((o) => live && setOptions(o));
    return () => {
      live = false;
    };
  }, []);
  return options;
}

/** English and Urdu as a segmented control, all other translations in a list. */
export function TranslationSwitcher() {
  const c = useUi().collection;
  const { locale } = useCollection();
  const choice = useTranslationChoice();
  const setTranslation = useCollectionStore((s) => s.setTranslation);
  const options = useTranslationOptions();
  const other = !PRIMARY.some((p) => p.slug === choice.slug);

  return (
    <div className="space-y-1.5">
      <div role="radiogroup" aria-label={c.translationLanguage} className="grid grid-cols-2 gap-1.5">
        {PRIMARY.map((p) => {
          const on = choice.slug === p.slug;
          return (
            <button
              key={p.slug}
              type="button"
              role="radio"
              aria-checked={on}
              lang={p.language}
              onClick={() => setTranslation(locale, { slug: p.slug, language: p.language })}
              className={cn(
                'min-h-11 rounded-lg border px-2 text-sm font-medium transition-colors',
                on ? 'border-[var(--accent)] bg-[rgb(var(--qr-active))] text-ink' : 'border-line bg-surface text-ink-2 hover:bg-surface-2',
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      <select
        aria-label={c.moreTranslations}
        value={other ? choice.slug : ''}
        onChange={(e) => {
          const found = options.find((o) => o.slug === e.target.value);
          if (found) setTranslation(locale, { slug: found.slug, language: found.language });
        }}
        className={cn(
          'min-h-11 w-full rounded-lg border bg-surface px-2.5 text-sm text-ink',
          other ? 'border-[var(--accent)]' : 'border-line',
        )}
      >
        <option value="">{c.moreTranslations}</option>
        {other && !options.some((o) => o.slug === choice.slug) && <option value={choice.slug}>{choice.slug}</option>}
        {options.map((o) => (
          <option key={o.slug} value={o.slug}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
