'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { emailApi, type TemplateInput } from '@/lib/email-studio-api';
import { ErrorState, SkeletonCard } from '../ui';
import { EmailBuilder } from './EmailBuilder';
import { newBlock } from './EmailContentBlocks';
import { EmailStudioHeader } from './EmailStudioLayout';
import { Btn, BtnLink, CARD, errorText, Field, FIELD, label, NoticeBar, useMeta, useUnsavedWarning, type Notice } from './common';

const blank = (): TemplateInput => ({
  name: '',
  category: 'custom',
  language: 'en',
  subject: '',
  preheader: '',
  design: { version: 1, layout: 'branded', contentWidth: 600, blocks: [newBlock('heading'), newBlock('paragraph')] },
});

export function EmailTemplateEditor({ id }: { id: string }) {
  const router = useRouter();
  const meta = useMeta();
  const [form, setForm] = useState<TemplateInput | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [tick, setTick] = useState(0);
  useUnsavedWarning(dirty);

  useEffect(() => {
    if (id === 'new') {
      setForm(blank());
      return;
    }
    emailApi
      .template(Number(id))
      .then(({ name, category, language, subject, preheader, design }) => setForm({ name, category, language, subject, preheader, design }))
      .catch(setLoadError);
  }, [id, tick]);

  if (loadError) {
    return (
      <div className={CARD}>
        <ErrorState
          error={loadError}
          onRetry={() => {
            setLoadError(null);
            setTick((t) => t + 1);
          }}
        />
      </div>
    );
  }
  if (!form) return <SkeletonCard lines={8} />;

  const set = (patch: Partial<TemplateInput>) => {
    setForm((f) => (f ? { ...f, ...patch } : f));
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const saved = id === 'new' ? await emailApi.createTemplate(form) : await emailApi.updateTemplate(Number(id), form);
      setDirty(false);
      setForm((f) => (f ? { ...f, design: saved.design } : f));
      setNotice({ tone: 'success', text: 'Template saved.' });
      if (id === 'new') router.replace(`/admin/email/templates/${saved.id}`);
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <EmailStudioHeader
        title={id === 'new' ? 'New template' : 'Edit template'}
        description="Changes apply to emails created from now on."
        actions={
          <>
            <BtnLink href="/admin/email/templates">Back to templates</BtnLink>
            <Btn variant="primary" busy={saving} onClick={() => void save()}>
              <Save aria-hidden /> Save template
            </Btn>
          </>
        }
      />
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />
      <div className={`${CARD} mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4`}>
        <Field label="Template name">
          <input className={FIELD} maxLength={80} value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label="Category">
          <select className={FIELD} value={form.category} onChange={(e) => set({ category: e.target.value })}>
            {(meta?.categories ?? [form.category]).map((c) => (
              <option key={c} value={c}>
                {label(c)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Language">
          <select className={FIELD} value={form.language} onChange={(e) => set({ language: e.target.value })}>
            {(meta?.languages ?? [form.language]).map((l) => (
              <option key={l} value={l}>
                {new Intl.DisplayNames(['en'], { type: 'language' }).of(l)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Preheader">
          <input className={FIELD} dir="auto" maxLength={200} value={form.preheader} onChange={(e) => set({ preheader: e.target.value })} />
        </Field>
        <Field label="Subject" className="sm:col-span-2 lg:col-span-4">
          <input className={FIELD} dir="auto" maxLength={200} value={form.subject} onChange={(e) => set({ subject: e.target.value })} />
        </Field>
      </div>
      <EmailBuilder
        design={form.design}
        onChange={(design) => set({ design })}
        subject={form.subject}
        preheader={form.preheader}
        language={form.language}
        category={form.category}
      />
    </>
  );
}
