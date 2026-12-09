'use client';

import { Check, Loader2, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import type { UiLocale } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';
import { useT } from '@/lib/i18n';
import { isRtlLocale } from '@/lib/i18n/messages';
import { LANGUAGES } from '@/lib/i18n/languages';
import { useApplyUiLocale } from '@/hooks/useApplyUiLocale';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LanguagePanel({ open, onOpenChange }: Props) {
  // The page's language comes from the URL prefix (/zh, /ar, …), not from saved settings.
  const { t, locale: currentLocale } = useT();
  const { applyUiLocale, applying } = useApplyUiLocale();

  const selectLanguage = async (locale: UiLocale) => {
    if (locale === currentLocale) {
      onOpenChange(false);
      return;
    }
    await applyUiLocale(locale);
    onOpenChange(false);
  };

  // Right-to-left pages open the drawer from the left edge (mirrors the header layout).
  const rtl = isRtlLocale(currentLocale);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={rtl ? 'left' : 'right'}
        className="flex w-full max-w-[320px] flex-col gap-0 border-line bg-surface p-0 text-ink [&>button]:hidden sm:max-w-[340px]"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <SheetTitle className="text-base font-bold text-ink">{t('selectLanguage')}</SheetTitle>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-surface-3 hover:text-ink"
            aria-label={t('close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto py-2">
          {LANGUAGES.map((lang) => {
            const active = currentLocale === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => void selectLanguage(lang.code)}
                disabled={applying !== null}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'flex w-full items-center gap-3 px-5 py-3 text-start text-[15px] transition hover:bg-surface-2 disabled:opacity-60',
                  active ? 'bg-[var(--accent)]/5 font-semibold text-[var(--accent)]' : 'text-ink'
                )}
              >
                <span lang={lang.code} dir={isRtlLocale(lang.code) ? 'rtl' : 'ltr'}>
                  {lang.label}
                </span>
                {applying === lang.code ? (
                  <Loader2 className="ms-auto h-4 w-4 animate-spin" aria-label={t('applyingLanguage')} />
                ) : (
                  active && <Check className="ms-auto h-4 w-4" aria-hidden />
                )}
              </button>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
