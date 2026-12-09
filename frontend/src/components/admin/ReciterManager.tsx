'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Play, FlaskConical } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { formatAdminDate } from '@/lib/admin-utils';
import { Button } from '@/components/ui/button';
import { AdminCard, AdminErrorBanner, AdminPageHeader } from './AdminShell';
import { DataTable, type Column } from './DataTable';
import { Drawer } from './overlays';
import { SkeletonRows, StatusIndicator } from './ui';

type AdminReciter = {
  id: number;
  slug: string;
  name: string;
  style: string | null;
  isActive: boolean;
  isDefault: boolean;
  source: string;
  lastSyncedAt: string | null;
  qfChapterReciterId: number | null;
  chapterAudioCount: number;
  ayahAudioCount: number;
};

type SyncLog = {
  id: number;
  mode: string;
  status: string;
  dryRun: boolean;
  triggeredBy: string;
  message: string | null;
  startedAt: string;
  finishedAt: string | null;
  counters: Record<string, Record<string, number>> | null;
};

const STATUS_STYLE: Record<string, string> = {
  success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
  partial: 'bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-300',
  failed: 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300',
  running: 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300',
  skipped: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export function ReciterManager() {
  const [reciters, setReciters] = useState<AdminReciter[]>([]);
  const [logs, setLogs] = useState<SyncLog[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminReciter | null>(null);
  const [sourceFilter, setSourceFilter] = useState('');

  const load = useCallback(async () => {
    setError(null);
    try {
      const [list, l] = await Promise.all([
        api<{ configured: boolean; items: AdminReciter[] }>('/admin/reciters'),
        api<SyncLog[]>('/admin/reciters/sync-logs', { params: { limit: 15 } }),
      ]);
      setReciters(list.items);
      setConfigured(list.configured);
      setLogs(l);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load reciters.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Poll while a sync is running.
  useEffect(() => {
    if (!logs.some((l) => l.status === 'running')) return;
    const t = setInterval(() => void load(), 4000);
    return () => clearInterval(t);
  }, [logs, load]);

  const start = async (path: string, body: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await api(path, { method: 'POST', body: JSON.stringify(body) });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not start sync.');
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (r: AdminReciter) => {
    try {
      await api(`/admin/reciters/${r.id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !r.isActive }) });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Update failed.');
    }
  };

  const columns: Column<AdminReciter>[] = [
    { key: 'name', header: 'Reciter', primary: true, value: (r) => r.name, cell: (r) => <div><div className="font-medium text-ink">{r.name}</div><div className="text-xs text-ink-3">{r.slug}{r.style ? ` · ${r.style}` : ''}</div></div> },
    { key: 'status', header: 'Status', value: (r) => (r.isActive ? 'Active' : 'Hidden'), cell: (r) => <StatusIndicator state={r.isActive ? 'healthy' : 'unknown'} label={r.isActive ? 'Active' : 'Hidden'} /> },
    { key: 'source', header: 'Source', value: (r) => r.source, cell: (r) => <span className="text-ink-2">{r.source === 'quran_foundation' ? 'Quran Foundation' : 'Legacy'}</span> },
    { key: 'chapters', header: 'Surahs', align: 'right', value: (r) => r.chapterAudioCount, cell: (r) => `${r.chapterAudioCount}/114` },
    { key: 'ayahs', header: 'Ayah audio', align: 'right', value: (r) => r.ayahAudioCount, cell: (r) => r.ayahAudioCount.toLocaleString() },
    { key: 'synced', header: 'Last sync', value: (r) => r.lastSyncedAt ?? '', cell: (r) => <span className="whitespace-nowrap text-ink-3">{r.lastSyncedAt ? formatAdminDate(r.lastSyncedAt) : '—'}</span> },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Reciters"
        description="Quran Foundation reciter directory. Audio is streamed from official URLs and never re-hosted; optional profile fields stay empty until a verified source provides them."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={busy || !configured} onClick={() => start('/admin/reciters/sync', { mode: 'full', dryRun: true })}>
              <FlaskConical className="mr-1.5 h-4 w-4" /> Dry run
            </Button>
            <Button variant="outline" size="sm" disabled={busy || !configured} onClick={() => start('/admin/reciters/sync', { mode: 'incremental' })}>
              <RefreshCw className="mr-1.5 h-4 w-4" /> Incremental
            </Button>
            <Button size="sm" disabled={busy || !configured} onClick={() => start('/admin/reciters/sync', { mode: 'full' })}>
              <Play className="mr-1.5 h-4 w-4" /> Full sync
            </Button>
          </div>
        }
      />
      {!configured ? <AdminErrorBanner message="Quran Foundation credentials are not configured on the server; sync is disabled." /> : null}
      {error ? <AdminErrorBanner message={error} /> : null}
      {loading ? (
        <div className="space-y-4"><SkeletonRows rows={6} /></div>
      ) : (
        <div className="space-y-6">
          <DataTable
            rows={sourceFilter ? reciters.filter((r) => r.source === sourceFilter) : reciters}
            columns={columns}
            rowKey={(r) => r.id}
            searchable
            pageSize={20}
            csvName="reciters"
            empty={{ title: 'No reciters', description: 'Run a sync or import the legacy directory.' }}
            onRowClick={setDetail}
            toolbar={
              <select aria-label="Filter by source" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="h-9 rounded-lg border border-line bg-surface px-3 text-sm">
                <option value="">All sources</option>
                <option value="quran_foundation">Quran Foundation</option>
                <option value="legacy">Legacy</option>
              </select>
            }
            rowActions={(r) => (
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="sm" disabled={busy || !configured} onClick={() => start(`/admin/reciters/${r.id}/sync`, {})}>Sync</Button>
                <Button variant="ghost" size="sm" onClick={() => toggle(r)}>{r.isActive ? 'Hide' : 'Show'}</Button>
              </div>
            )}
          />

          <Drawer open={!!detail} onOpenChange={(o) => !o && setDetail(null)} title={detail?.name ?? ''} description={detail?.slug}>
            {detail && (
              <dl className="space-y-3 text-sm">
                {([
                  ['Source', detail.source === 'quran_foundation' ? 'Quran Foundation' : 'Legacy'],
                  ['Style', detail.style ?? '—'],
                  ['Status', detail.isActive ? 'Visible to users' : 'Hidden'],
                  ['Default reciter', detail.isDefault ? 'Yes' : 'No'],
                  ['Chapter audio', `${detail.chapterAudioCount}/114 surahs`],
                  ['Ayah audio', detail.ayahAudioCount.toLocaleString()],
                  ['Last sync', detail.lastSyncedAt ? formatAdminDate(detail.lastSyncedAt) : 'Never'],
                  ['QF chapter id', detail.qfChapterReciterId ?? '—'],
                ] as [string, string | number][]).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-line-subtle pb-2"><dt className="text-ink-3">{k}</dt><dd className="text-right text-ink">{v}</dd></div>
                ))}
              </dl>
            )}
          </Drawer>

          <AdminCard>
            <h2 className="mb-3 text-sm font-semibold">Sync history</h2>
            {logs.length === 0 ? (
              <p className="text-sm text-ink-3">No sync has run yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                {logs.map((l) => (
                  <li key={l.id} className="flex flex-wrap items-center gap-3 py-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[l.status] ?? STATUS_STYLE.skipped}`}>{l.status}</span>
                    <span className="font-medium">{l.mode}{l.dryRun ? ' (dry run)' : ''}</span>
                    <span className="text-ink-3">{l.triggeredBy} · {formatAdminDate(l.startedAt)}</span>
                    {l.counters?.chapterAudio ? (
                      <span className="text-ink-3">
                        chapters +{l.counters.chapterAudio.created}/~{l.counters.chapterAudio.updated}
                        {l.counters.ayahAudio ? ` · ayahs +${l.counters.ayahAudio.created}/~${l.counters.ayahAudio.updated}` : ''}
                      </span>
                    ) : null}
                    {l.message ? <span className="text-ink-3">{l.message}</span> : null}
                  </li>
                ))}
              </ul>
            )}
          </AdminCard>
        </div>
      )}
    </div>
  );
}
