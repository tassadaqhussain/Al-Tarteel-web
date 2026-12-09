'use client';

import { Trash2 } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useAppLocale } from '@/components/i18n/LocaleProvider';
import { formatDate } from '@/lib/tools/format';
import type { useToolHistory } from '@/lib/tools/storage';

/** Optional, device-only list of saved result summaries. Off until the person turns it on. */
export function ToolHistory({ history, canSave, onSave }: { history: ReturnType<typeof useToolHistory>; canSave: boolean; onSave: () => void }) {
  const t = useUi().tools.common;
  const locale = useAppLocale();
  return (
    <section aria-labelledby="history-title" className="qp-card p-4 print:hidden">
      <h3 id="history-title" className="text-sm font-bold text-ink">
        {t.historyTitle}
      </h3>
      <p className="mt-1 text-xs text-ink-muted">{t.historyHint}</p>
      <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          checked={history.enabled}
          onChange={(e) => history.setEnabled(e.target.checked)}
          className="h-5 w-5 accent-[var(--accent)]"
        />
        {t.historyToggle}
      </label>
      {history.enabled ? (
        <div className="mt-2">
          <button
            type="button"
            disabled={!canSave}
            onClick={onSave}
            className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink hover:bg-surface-3 disabled:opacity-50"
          >
            {t.historySave}
          </button>
          {history.entries.length === 0 ? (
            <p className="mt-3 text-xs text-ink-muted">{t.historyEmpty}</p>
          ) : (
            <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
              {history.entries.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-3 p-3">
                  <div className="min-w-0 text-xs text-ink-2">
                    <p className="font-semibold text-ink">
                      {e.title} · <span className="font-normal text-ink-muted">{formatDate(locale, e.at)}</span>
                    </p>
                    {e.lines.map((l) => (
                      <p key={l}>{l}</p>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => history.remove(e.id)}
                    aria-label={`${t.historyDelete}: ${e.title}`}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-3 hover:text-ink"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {history.entries.length > 0 ? (
            <button type="button" onClick={history.clear} className="mt-2 min-h-11 text-xs font-semibold text-[var(--accent)] hover:underline">
              {t.historyClear}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
