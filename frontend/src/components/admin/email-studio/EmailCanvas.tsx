'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowUp, Copy, GripVertical, Trash2 } from 'lucide-react';
import { emailApi, type Block, type EmailDesign } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { blockInfo } from './EmailContentBlocks';
import { RichTextEditor } from './RichTextEditor';
import { EmailFrame, errorText } from './common';

export const FONT_STACKS: Record<string, string> = {
  georgia: "Georgia, 'Times New Roman', serif",
  arial: 'Arial, Helvetica, sans-serif',
  verdana: 'Verdana, Geneva, sans-serif',
  tahoma: 'Tahoma, Geneva, sans-serif',
  trebuchet: "'Trebuchet MS', sans-serif",
  times: "'Times New Roman', Times, serif",
  system: '-apple-system, Segoe UI, Roboto, sans-serif',
};

const INLINE = 'w-full resize-none border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ad-green))]';

type Update = (props: Record<string, any>) => void;

function Line({ value, onChange, label, className, style }: { value: string; onChange: (v: string) => void; label: string; className?: string; style?: CSSProperties }) {
  return (
    <textarea
      aria-label={label}
      placeholder={label}
      dir="auto"
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(INLINE, '[field-sizing:content]', className)}
      style={{ textAlign: 'inherit', ...style }}
    />
  );
}

/** Quran text is shown from the database and cannot be typed over. */
function Verse({ block, update }: { block: Block; update: Update }) {
  const { surah, ayah, translator, arabic, translation, reference } = block.props;
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      emailApi
        .verse(Number(surah), Number(ayah), translator || undefined)
        .then((v) => {
          if (!live) return;
          setError('');
          if (v.arabic !== arabic || v.translation !== translation) update({ ...block.props, ...v });
        })
        .catch((err) => live && setError(errorText(err)));
    }, 400);
    return () => {
      live = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surah, ayah, translator]);

  if (error) return <p className="text-sm text-danger">{error}</p>;
  return (
    <blockquote className="rounded-md border-s-[3px] border-[#B39A62] bg-[#F7F5EF] p-4 text-center">
      <p dir="rtl" lang="ar" className="text-2xl leading-loose">{arabic || 'Loading verse…'}</p>
      {translation ? <p dir="auto" className="mt-2 text-sm">{translation}</p> : null}
      <p className="mt-2 text-xs text-[#64748B]">{reference}</p>
    </blockquote>
  );
}

function Editable({ block, selected, update }: { block: Block; selected: boolean; update: Update }) {
  const p = block.props;
  const s = block.style;
  const set = (patch: Record<string, any>) => update({ ...p, ...patch });
  switch (block.type) {
    case 'heading':
      return (
        <Line
          label="Heading text"
          value={p.text}
          onChange={(text) => set({ text })}
          style={{ fontSize: s.fontSize ?? (p.level === 1 ? 26 : p.level === 3 ? 17 : 21), fontWeight: s.fontWeight ?? 700, color: s.color ?? '#103C32' }}
        />
      );
    case 'paragraph':
      return <RichTextEditor label="Paragraph" value={p.html} onChange={(html) => set({ html })} toolbar={selected} />;
    case 'image':
      return p.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.src} alt={p.alt} style={{ width: `${s.width ?? 100}%`, borderRadius: s.radius, display: 'inline-block' }} />
      ) : (
        <div className="rounded-md border border-dashed border-[#c5d0cb] p-8 text-center text-sm text-[#64748B]">Add an image address in Properties</div>
      );
    case 'button':
      return (
        <span className="inline-block px-5 py-2.5" style={{ background: s.buttonColor ?? '#08664F', color: s.buttonTextColor ?? '#fff', borderRadius: s.radius ?? 8 }}>
          <input
            aria-label="Button label"
            value={p.label}
            onChange={(e) => set({ label: e.target.value })}
            dir="auto"
            size={Math.max(8, p.label.length)}
            className={cn(INLINE, 'w-auto text-center font-semibold')}
          />
        </span>
      );
    case 'divider':
      return <hr style={{ borderColor: s.color ?? '#E2E8E5' }} />;
    case 'spacer':
      return <div style={{ height: p.height }} aria-hidden />;
    case 'verse':
      return <Verse block={block} update={update} />;
    case 'hadith':
      return (
        <blockquote className="rounded-md border-s-[3px] border-[#08664F] bg-[#F5F7F8] p-4">
          <Line label="Arabic text (optional)" value={p.arabic} onChange={(arabic) => set({ arabic })} className="text-xl leading-loose" />
          <Line label="Hadith text" value={p.text} onChange={(text) => set({ text })} />
          <Line label="Source (required)" value={p.source} onChange={(source) => set({ source })} className="text-xs text-[#64748B]" />
        </blockquote>
      );
    case 'features':
      return (
        <ul className="space-y-2">
          {p.items.map((item: { title: string; text: string }, i: number) => {
            const change = (patch: Partial<typeof item>) => set({ items: p.items.map((it: typeof item, j: number) => (j === i ? { ...it, ...patch } : it)) });
            return (
              <li key={i} className="border-b border-[#E2E8E5] pb-2">
                <Line label="Feature title" value={item.title} onChange={(title) => change({ title })} className="font-semibold" />
                <Line label="Feature description" value={item.text} onChange={(text) => change({ text })} className="text-sm text-[#64748B]" />
              </li>
            );
          })}
        </ul>
      );
    case 'social':
      return (
        <p className="space-x-3 text-sm text-[#08664F] underline">
          {p.links.map((l: { label: string }, i: number) => (
            <span key={i}>{l.label || 'Link'}</span>
          ))}
        </p>
      );
    case 'header':
      return (
        <div className="rounded-md p-4 text-white" style={{ background: s.background ?? '#103C32' }}>
          <Line label="Header title" value={p.title} onChange={(title) => set({ title })} className="text-xl font-bold" />
          <Line label="Header subtitle" value={p.subtitle} onChange={(subtitle) => set({ subtitle })} className="text-sm opacity-80" />
        </div>
      );
    case 'footer':
      return <Line label="Footer text" value={p.text} onChange={(text) => set({ text })} className="text-xs text-[#64748B]" />;
    case 'columns':
      return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <RichTextEditor label="Left column" value={p.left} onChange={(left) => set({ left })} toolbar={false} />
          <RichTextEditor label="Right column" value={p.right} onChange={(right) => set({ right })} toolbar={false} />
        </div>
      );
    case 'html':
      return p.html ? (
        <EmailFrame html={p.html} title="Custom HTML block" className="pointer-events-none h-32" />
      ) : (
        <p className="text-sm text-[#64748B]">Add HTML in Properties</p>
      );
  }
}

export function EmailCanvas({
  design,
  selectedId,
  onSelect,
  onChange,
  onMove,
  onDuplicate,
  onDelete,
}: {
  design: EmailDesign;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (id: string, props: Record<string, any>) => void;
  onMove: (id: string, to: number) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [dragging, setDragging] = useState<string | null>(null);
  return (
    <div className="rounded-xl border border-line bg-surface-3 p-2 sm:p-4" onClick={(e) => e.target === e.currentTarget && onSelect(null)}>
      {/* The email itself is always light, like most inboxes. */}
      <div className="mx-auto w-full bg-white px-4 py-6 text-[15px] leading-relaxed text-[#17232F] sm:px-7" style={{ maxWidth: design.contentWidth }}>
        {design.blocks.length === 0 ? <p className="py-10 text-center text-sm text-[#64748B]">This email is empty. Add a block to begin.</p> : null}
        {design.blocks.map((block, i) => {
          const selected = block.id === selectedId;
          const s = block.style;
          const name = blockInfo(block.type).label;
          const action = (title: string, Icon: typeof Copy, run: () => void, disabled = false) => (
            <button
              type="button"
              title={title}
              aria-label={`${title} ${name} block`}
              disabled={disabled}
              onClick={(e) => {
                const button = e.currentTarget;
                run();
                // Reordering moves the DOM node and drops focus; give it back for keyboard users.
                requestAnimationFrame(() => {
                  if (!button.isConnected) return;
                  (button.disabled ? button.parentElement?.querySelector<HTMLElement>('button:not(:disabled)') : button)?.focus();
                });
              }}
              className="rounded p-1 hover:bg-surface-3 disabled:opacity-30"
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
            </button>
          );
          return (
            <div
              key={block.id}
              className={cn('group relative rounded outline-offset-2', selected ? 'outline outline-2 outline-[#08664F]' : 'hover:outline hover:outline-1 hover:outline-[#c5d0cb]')}
              onFocusCapture={() => onSelect(block.id)}
              onClick={() => onSelect(block.id)}
              onDragOver={(e) => dragging && e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragging) onMove(dragging, i);
                setDragging(null);
              }}
            >
              <div
                className={cn(
                  'absolute -top-3 end-1 z-10 items-center gap-0.5 rounded-md border border-line bg-surface px-1 text-ink-2 shadow-sm',
                  selected ? 'flex' : 'hidden group-focus-within:flex group-hover:flex',
                )}
              >
                <span
                  draggable
                  onDragStart={() => setDragging(block.id)}
                  onDragEnd={() => setDragging(null)}
                  className="cursor-grab p-1"
                  aria-hidden
                >
                  <GripVertical className="h-3.5 w-3.5" />
                </span>
                <button type="button" className="px-1 text-[11px] font-medium" onClick={() => onSelect(block.id)}>
                  {name}
                </button>
                {action('Move up', ArrowUp, () => onMove(block.id, i - 1), i === 0)}
                {action('Move down', ArrowDown, () => onMove(block.id, i + 1), i === design.blocks.length - 1)}
                {action('Duplicate', Copy, () => onDuplicate(block.id))}
                {action('Delete', Trash2, () => onDelete(block.id))}
              </div>
              <div
                style={{
                  margin: `${s.margin ?? 0}px 0`,
                  padding: `${Math.max(s.padding ?? 0, 4)}px 0`,
                  textAlign: s.align,
                  fontFamily: s.fontFamily ? FONT_STACKS[s.fontFamily] : undefined,
                  fontSize: s.fontSize,
                  fontWeight: s.fontWeight,
                  color: s.color,
                  lineHeight: s.lineHeight,
                  background: ['verse', 'header'].includes(block.type) ? undefined : s.background,
                }}
              >
                <Editable block={block} selected={selected} update={(props) => onChange(block.id, props)} />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-center text-xs text-ink-3">The branded header, footer and unsubscribe links are added automatically. Use Preview to see the final email.</p>
    </div>
  );
}
