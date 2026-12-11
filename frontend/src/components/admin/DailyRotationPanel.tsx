'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminApi, ApiError, motivationApi, type MotivationSettings } from '@/lib/api';
import { localDateKey } from '@/lib/daily-motivation/messages';
import { buildDailyPool } from '@/lib/daily-motivation/pool';
import { addDays, pickDailyEntry, type MotivationConfig } from '@/lib/daily-motivation/rotation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminCard, AdminErrorBanner } from './AdminShell';

const SELECT = 'rounded-lg border border-line bg-surface px-3 py-2 text-sm';

/** What visitors see today and next, with the two overrides: pin one message, or hide it. */
export function DailyRotationPanel({ refreshKey }: { refreshKey: unknown }) {
  const [language, setLanguage] = useState<'en' | 'ur' | 'ar'>('en');
  const [config, setConfig] = useState<MotivationConfig | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [choice, setChoice] = useState('');
  const [duration, setDuration] = useState<'today' | 'always'>('today');

  const load = useCallback(async () => {
    try {
      setConfig(await motivationApi.daily(language));
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load the daily message.');
    }
  }, [language]);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const save = async (body: Partial<MotivationSettings>) => {
    setSaving(true);
    try {
      await adminApi.updateMotivationSettings(body);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  if (!config) return error ? <AdminErrorBanner message={error} /> : null;

  const today = localDateKey();
  const pool = buildDailyPool(language, {}, config.messages);
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i);
    return { date, picked: pickDailyEntry(pool, date, { ...config, enabled: true }) };
  });
  // False for an expired pin, or one whose message is no longer live.
  const pinActive = Boolean(days[0]!.picked?.pinned);

  return (
    <AdminCard className="mb-8 space-y-5">
      {error ? <AdminErrorBanner message={error} /> : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-ink">Schedule</h2>
          <Badge variant={config.enabled ? 'default' : 'secondary'}>
            {!config.enabled ? 'Hidden on site' : pinActive ? 'Pinned' : 'Automatic'}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Preview language"
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value as typeof language);
              setChoice('');
            }}
            className={SELECT}
          >
            <option value="en">English</option>
            <option value="ur">Urdu</option>
            <option value="ar">Arabic</option>
          </select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => void save({ enabled: !config.enabled })}
          >
            {config.enabled ? 'Hide daily message' : 'Show daily message'}
          </Button>
          {config.pinnedKey ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => void save({ pinnedKey: null })}
            >
              Unpin, back to automatic
            </Button>
          ) : null}
        </div>
      </div>

      <ol className="divide-y divide-line text-sm">
        {days.map(({ date, picked }, i) => (
          <li key={date} className="flex gap-4 py-2">
            <span className="w-24 shrink-0 text-ink-3">{i === 0 ? 'Today' : date}</span>
            <span className={i === 0 ? 'font-medium text-ink' : 'text-ink-2'} dir="auto">
              {picked?.entry.text}
            </span>
            {picked?.pinned ? <Badge variant="outline" className="ml-auto h-fit">Pinned</Badge> : null}
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Message to pin"
          value={choice}
          onChange={(e) => setChoice(e.target.value)}
          className={`${SELECT} min-w-0 max-w-full flex-1`}
        >
          <option value="">Choose a message to pin…</option>
          {pool.map((m) => (
            <option key={m.key} value={m.key}>
              {m.text}
            </option>
          ))}
        </select>
        <select
          aria-label="Pin duration"
          value={duration}
          onChange={(e) => setDuration(e.target.value as typeof duration)}
          className={SELECT}
        >
          <option value="today">Today only</option>
          <option value="always">Until I unpin</option>
        </select>
        <Button
          type="button"
          size="sm"
          disabled={saving || !choice}
          onClick={() =>
            void save({ pinnedKey: choice, pinnedUntil: duration === 'today' ? today : null })
          }
        >
          Pin
        </Button>
      </div>
      <p className="text-xs text-ink-3">
        Days follow each visitor’s own clock. A message you wrote only appears to readers of its
        language, and adding or removing messages shifts the schedule.
      </p>
    </AdminCard>
  );
}
