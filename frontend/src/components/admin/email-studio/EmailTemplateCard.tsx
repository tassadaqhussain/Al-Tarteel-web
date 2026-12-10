'use client';

import { useEffect, useRef, useState } from 'react';
import { Copy, Eye, Pencil, Send, Trash2 } from 'lucide-react';
import type { Template } from '@/lib/email-studio-api';
import { formatAdminDate } from '@/lib/admin-utils';
import { cn } from '@/lib/utils';
import { Btn, BtnLink, CARD, EmailFrame, label } from './common';

/** The real rendered email, scaled down to fit. */
function Thumbnail({ html, name, className }: { html: string; name: string; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setScale(el.clientWidth / 640));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn('relative overflow-hidden bg-white', className)} aria-hidden>
      <div className="pointer-events-none absolute left-0 top-0 h-[900px] w-[640px] origin-top-left" style={{ transform: `scale(${scale})` }}>
        <EmailFrame html={html} title={`${name} thumbnail`} className="h-full" />
      </div>
    </div>
  );
}

export function EmailTemplateCard({
  template,
  list,
  onPreview,
  onUse,
  onDuplicate,
  onDelete,
}: {
  template: Template;
  list: boolean;
  onPreview: () => void;
  onUse: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const icon = (text: string, Icon: typeof Eye, run: () => void) => (
    <Btn small variant="ghost" title={text} aria-label={`${text} ${template.name}`} onClick={run}>
      <Icon aria-hidden />
    </Btn>
  );
  return (
    <article className={cn(CARD, 'overflow-hidden', list && 'flex items-center gap-3 p-2')}>
      <Thumbnail html={template.previewHtml} name={template.name} className={list ? 'h-16 w-20 shrink-0 rounded-md border border-line' : 'h-44 border-b border-line'} />
      <div className={cn('min-w-0 flex-1', !list && 'p-3')}>
        <h2 className="truncate text-sm font-semibold text-ink">{template.name}</h2>
        <p className="truncate text-xs text-ink-3">
          {label(template.category)} · {formatAdminDate(template.updatedAt)}
        </p>
        <div className={cn('flex flex-wrap items-center gap-1', list ? 'mt-1' : 'mt-3')}>
          <Btn small variant="primary" onClick={onUse}>
            <Send aria-hidden /> Use
          </Btn>
          <BtnLink small href={`/admin/email/templates/${template.id}`}>
            <Pencil aria-hidden /> Edit
          </BtnLink>
          {icon('Preview', Eye, onPreview)}
          {icon('Duplicate', Copy, onDuplicate)}
          {icon('Delete', Trash2, onDelete)}
        </div>
      </div>
    </article>
  );
}
