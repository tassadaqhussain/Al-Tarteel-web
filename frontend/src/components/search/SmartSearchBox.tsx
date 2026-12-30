'use client';
import { useUi } from '@/components/i18n/LocaleProvider';

import { localizeHref } from '@/lib/i18n/localize-href';
import { FormEvent, useEffect, useId, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { BookMarked, Clock, Hash, Loader2, Search, X } from 'lucide-react';
import {
  getSearchSuggestions,
  type SearchSuggestion,
} from '@/lib/search-intelligence';
import { cn } from '@/lib/utils';
import { VoiceSearchButton } from '@/components/VoiceSearchButton';
import { resolveDirectSearchHref } from '@/lib/search-navigation';
import { trackSearch } from '@/lib/analytics';
import { useT } from '@/lib/i18n';
import { isPrefixedLocale, localePath } from '@/lib/i18n/content-locales';

const SUGGEST_MIN_CHARS = 3;
const RECENT_KEY = 'qp-recent-searches';
const RECENT_MAX = 5;
const KIND_ORDER: Record<SearchSuggestion['kind'], number> = { surah: 0, topic: 1, query: 2 };

function readRecents(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string').slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

interface Props {
  placeholder?: string;
  searchButtonLabel?: string;
  /** hero = pill with green Search button; pill = rounded homepage field; landing = refined bordered landing bar; plain = input only */
  variant?: 'hero' | 'pill' | 'landing' | 'plain';
  className?: string;
  autoFocus?: boolean;
  initialQuery?: string;
  /** Called instead of navigating when user runs a text search (optional) */
  onSearchNavigate?: (query: string) => void;
}

export function SmartSearchBox({
  placeholder = 'Type surah name, page or verse…',
  searchButtonLabel = 'Search',
  variant = 'hero',
  className,
  autoFocus,
  initialQuery = '',
  onSearchNavigate,
}: Props) {
  const ui = useUi();
  const miscUi = ui.misc;
  const j = ui.journey;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const push = (href: string) => startTransition(() => router.push(href));
  const listId = useId();
  const { locale } = useT();
  const localizedHref = (href: string) => localizeHref(locale, href);
  const [query, setQuery] = useState(initialQuery);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [activeSuggest, setActiveSuggest] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [recents, setRecents] = useState<string[]>([]);
  useEffect(() => setRecents(readRecents()), []);

  // Grouped by category (surahs, topics, free-text) so the list reads as sections.
  const suggestions = useMemo(
    () =>
      query.trim().length >= SUGGEST_MIN_CHARS
        ? getSearchSuggestions(query, 8)
            .map((s, i) => ({ s, i }))
            .sort((a, b) => KIND_ORDER[a.s.kind] - KIND_ORDER[b.s.kind] || a.i - b.i)
            .map(({ s }) => s)
        : [],
    [query],
  );
  const showRecents = suggestOpen && query.trim() === '' && recents.length > 0;
  const catLabel = (k: SearchSuggestion['kind']) =>
    k === 'surah' ? j.catSurahs : k === 'topic' ? j.catTopics : j.catSearch;

  useEffect(() => {
    setActiveSuggest(-1);
    if (query.trim().length >= SUGGEST_MIN_CHARS && suggestions.length > 0) {
      setSuggestOpen(true);
    } else if (query.trim().length < SUGGEST_MIN_CHARS) {
      setSuggestOpen(false);
    }
  }, [query, suggestions.length]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setSuggestOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const goSearch = (raw: string) => {
    const typed = raw.trim();
    if (!typed) return;
    setSuggestOpen(false);
    trackSearch(typed, undefined, 'smart_box');
    try {
      const next = [typed, ...readRecents().filter((r) => r.toLowerCase() !== typed.toLowerCase())].slice(0, RECENT_MAX);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      setRecents(next);
    } catch {
      /* private mode: recents are optional */
    }

    const directHref = resolveDirectSearchHref(typed);
    if (directHref) {
      push(localizedHref(directHref));
      return;
    }

    if (onSearchNavigate) {
      onSearchNavigate(typed);
      return;
    }
    push(localizedHref(`/search?q=${encodeURIComponent(typed)}`));
  };

  const applySuggestion = (s: SearchSuggestion) => {
    setSuggestOpen(false);
    if (s.href) {
      push(localizedHref(s.href));
      return;
    }
    setQuery(s.query);
    goSearch(s.query);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    goSearch(query);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (suggestOpen && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveSuggest((i) => Math.min(i + 1, suggestions.length - 1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveSuggest((i) => Math.max(i - 1, -1));
        return;
      }
      if (e.key === 'Enter' && activeSuggest >= 0 && suggestions[activeSuggest]) {
        e.preventDefault();
        applySuggestion(suggestions[activeSuggest]);
        return;
      }
      if (e.key === 'Escape') {
        setSuggestOpen(false);
        return;
      }
    }
  };

  return (
    <div ref={boxRef} className={cn('relative', className)}>
      <form
        onSubmit={onSubmit}
        className={cn(variant === 'hero' && 'group relative')}
      >
        <div
          className={cn(
            'relative flex items-center',
            variant === 'hero'
              ? 'overflow-visible rounded-xl border border-line-strong bg-surface p-1.5 shadow-sm focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20'
              : variant === 'landing'
                ? 'h-[50px] rounded-xl border border-[#CFC0A2] bg-white pe-2 shadow-[0_2px_10px_rgba(16,47,44,0.04)] transition focus-within:border-[#B89A5F] focus-within:ring-2 focus-within:ring-[#B89A5F]/25 dark:border-[#2C4E48] dark:bg-[#132522] sm:h-[52px]'
                : variant === 'pill'
                  ? 'h-[52px] rounded-[28px] border border-[rgb(var(--qp-teal))] bg-[rgb(var(--qp-input))] pe-1.5 focus-within:ring-2 focus-within:ring-[rgb(var(--qp-teal))]/30 lg:h-14'
                  : 'rounded-md border border-line bg-surface px-4 py-3 shadow-sm focus-within:border-[var(--accent)]',
          )}
        >
          {pending ? (
            <Loader2
              className={cn('h-5 w-5 shrink-0 animate-spin', variant === 'landing' ? 'ms-4 text-[#B89A5F]' : 'text-brand', variant !== 'plain' && variant !== 'landing' && 'ms-4')}
              aria-hidden
            />
          ) : (
            <Search className={cn('h-5 w-5 shrink-0', variant === 'landing' ? 'ms-4 text-[#8C7A56] dark:text-[#B89A5F]' : 'text-brand', variant !== 'plain' && variant !== 'landing' && 'ms-4')} aria-hidden />
          )}
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            autoFocus={autoFocus}
            placeholder={placeholder}
            aria-label={placeholder}
            className={cn(
              'min-w-0 flex-1 bg-transparent text-ink placeholder-ink-faint outline-none',
              variant === 'hero' ? 'px-3 py-2.5' : 'px-3',
            )}
            value={query}
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={suggestOpen}
            aria-controls={listId}
            aria-activedescendant={suggestOpen && activeSuggest >= 0 ? `${listId}-${activeSuggest}` : undefined}
            aria-busy={pending}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (
                (query.trim().length >= SUGGEST_MIN_CHARS && suggestions.length) ||
                (query.trim() === '' && recents.length)
              ) {
                setSuggestOpen(true);
              }
            }}
            onKeyDown={onKeyDown}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestOpen(false);
                inputRef.current?.focus();
              }}
              className="me-1 flex h-9 w-9 items-center justify-center rounded-full text-ink-faint hover:bg-surface-3 hover:text-ink-2"
              aria-label={miscUi.clearInput}
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <VoiceSearchButton className="me-1" />
          {(variant === 'pill' || variant === 'landing') && (
            <button type="submit" className="sr-only">
              {searchButtonLabel}
            </button>
          )}
          {variant === 'hero' && (
            <button
              type="submit"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90 sm:w-auto sm:px-6 sm:py-2.5"
            >
              <Search className="h-4 w-4 sm:hidden" aria-hidden />
              <span className="sr-only sm:not-sr-only">{searchButtonLabel}</span>
            </button>
          )}
        </div>
      </form>

      {showRecents && (
        <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-xl border border-line bg-surface py-2 shadow-lg">
          <div className="flex items-center justify-between px-4 pb-1.5 pt-1">
            <p className="qp-eyebrow">{j.recentSearches}</p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem(RECENT_KEY);
                } catch {
                  /* ignore */
                }
                setRecents([]);
              }}
              className="min-h-8 px-1 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              {j.clearRecent}
            </button>
          </div>
          <ul>
            {recents.map((r) => (
              <li key={r}>
                <button
                  type="button"
                  onClick={() => {
                    setQuery(r);
                    goSearch(r);
                  }}
                  className="flex min-h-11 w-full items-center gap-3 px-4 py-2 text-start text-sm text-ink transition hover:bg-surface-2"
                >
                  <Clock className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden />
                  <span className="truncate">{r}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {suggestOpen && suggestions.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-40 mt-2 max-h-96 w-full overflow-auto rounded-xl border border-line bg-surface py-2 shadow-lg"
        >
          {suggestions.map((s, i) => (
            <li key={s.id} id={`${listId}-${i}`} role="option" aria-selected={i === activeSuggest}>
              {(i === 0 || suggestions[i - 1].kind !== s.kind) && (
                <p className="qp-eyebrow px-4 pb-1 pt-2">{catLabel(s.kind)}</p>
              )}
              <button
                type="button"
                onMouseEnter={() => setActiveSuggest(i)}
                onClick={() => applySuggestion(s)}
                className={cn(
                  'flex min-h-11 w-full items-center gap-3 px-4 py-2 text-start transition',
                  i === activeSuggest ? 'bg-surface-3' : 'hover:bg-surface-2',
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                    s.kind === 'surah'
                      ? 'bg-[var(--accent)]/10 text-brand'
                      : s.kind === 'topic'
                        ? 'bg-warning-surface text-warning'
                        : 'bg-surface-3 text-ink-muted',
                  )}
                >
                  {s.kind === 'surah' ? (
                    <BookMarked className="h-4 w-4" />
                  ) : s.kind === 'topic' ? (
                    <Hash className="h-4 w-4" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{s.label}</span>
                  {s.subtitle && (
                    <span className="block truncate text-xs text-ink-muted">{s.subtitle}</span>
                  )}
                </span>
                {s.href && (
                  <span className="text-[10px] font-bold uppercase tracking-wide text-brand">{j.open}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
