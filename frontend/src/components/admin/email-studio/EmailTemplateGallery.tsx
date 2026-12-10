'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FilePlus2, LayoutGrid, List, Search } from 'lucide-react';
import { emailApi, type Template } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { useConfirm } from '../overlays';
import { EmptyState, ErrorState, SkeletonCard, useSection } from '../ui';
import { EmailStudioHeader } from './EmailStudioLayout';
import { EmailTemplateCard } from './EmailTemplateCard';
import { Btn, BtnLink, CARD, EmailFrame, errorText, FIELD, label, Modal, NoticeBar, useMeta, type Notice } from './common';

export function EmailTemplateGallery() {
  const router = useRouter();
  const meta = useMeta();
  const { data, error, loading, reload } = useSection(() => emailApi.templates(), []);
  const { ask, dialog } = useConfirm();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [preview, setPreview] = useState<Template | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const act = async (fn: () => Promise<unknown>) => {
    setNotice(null);
    try {
      await fn();
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    }
  };
  const use = (t: Template) =>
    act(async () => {
      const campaign = await emailApi.createCampaign({
        name: t.name,
        subject: t.subject,
        preheader: t.preheader,
        category: t.category,
        language: t.language,
        templateId: t.id,
        design: t.design,
      });
      router.push(`/admin/email/compose?id=${campaign.id}`);
    });

  const rows = (data ?? []).filter(
    (t) => (!category || t.category === category) && `${t.name} ${t.subject}`.toLowerCase().includes(q.trim().toLowerCase()),
  );

  return (
    <>
      {dialog}
      <EmailStudioHeader
        title="Templates"
        description="Reusable emails for your community."
        actions={
          <BtnLink variant="primary" href="/admin/email/templates/new">
            <FilePlus2 aria-hidden /> New template
          </BtnLink>
        }
      />
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-ink-3" aria-hidden />
          <input aria-label="Search templates" placeholder="Search templates" className={cn(FIELD, 'pl-8')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select aria-label="Category" className={cn(FIELD, 'w-auto')} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {meta?.categories.map((c) => (
            <option key={c} value={c}>
              {label(c)}
            </option>
          ))}
        </select>
        <span className="flex-1" />
        <Btn small aria-label="Grid view" aria-pressed={view === 'grid'} variant={view === 'grid' ? 'primary' : 'secondary'} onClick={() => setView('grid')}>
          <LayoutGrid aria-hidden />
        </Btn>
        <Btn small aria-label="List view" aria-pressed={view === 'list'} variant={view === 'list' ? 'primary' : 'secondary'} onClick={() => setView('list')}>
          <List aria-hidden />
        </Btn>
      </div>

      {error && !data ? (
        <div className={CARD}>
          <ErrorState error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <SkeletonCard key={i} lines={5} />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className={CARD}>
          <EmptyState title="No templates found" description="Try another search or create a template." />
        </div>
      ) : (
        <div className={view === 'grid' ? 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4' : 'space-y-2'}>
          {rows.map((t) => (
            <EmailTemplateCard
              key={t.id}
              template={t}
              list={view === 'list'}
              onPreview={() => setPreview(t)}
              onUse={() => void use(t)}
              onDuplicate={() =>
                void act(async () => {
                  await emailApi.duplicateTemplate(t.id);
                  reload();
                })
              }
              onDelete={async () => {
                if (!(await ask({ title: 'Delete template?', description: `"${t.name}" will be removed. Emails already created from it are kept.` }))) return;
                await act(async () => {
                  await emailApi.deleteTemplate(t.id);
                  reload();
                });
              }}
            />
          ))}
        </div>
      )}

      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.name ?? 'Preview'} description={preview?.subject} wide>
        {preview ? <EmailFrame html={preview.previewHtml} className="h-[65dvh] rounded-lg border border-line" /> : null}
      </Modal>
    </>
  );
}
