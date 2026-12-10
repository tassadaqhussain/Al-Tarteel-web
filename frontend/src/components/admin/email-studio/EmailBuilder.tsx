'use client';

import { useCallback, useRef, useState } from 'react';
import { Eye, PanelRightClose, PanelRightOpen, PencilLine, Plus, Redo2, SlidersHorizontal, Undo2 } from 'lucide-react';
import type { Block, BlockType, EmailDesign } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { EmailCanvas } from './EmailCanvas';
import { EmailContentBlocks, newBlock } from './EmailContentBlocks';
import { EmailPreview } from './EmailPreview';
import { EmailPropertiesPanel } from './EmailPropertiesPanel';
import { Btn, CARD, Modal, useMeta } from './common';

export function EmailBuilder({
  design,
  onChange,
  subject,
  preheader,
  language,
  category,
}: {
  design: EmailDesign;
  onChange: (design: EmailDesign) => void;
  subject: string;
  preheader: string;
  language: string;
  category: string;
}) {
  const meta = useMeta();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<'edit' | 'preview'>('edit');
  const [panel, setPanel] = useState(true);
  const [sheet, setSheet] = useState<'blocks' | 'properties' | null>(null);
  const past = useRef<EmailDesign[]>([]);
  const future = useRef<EmailDesign[]>([]);
  const lastPush = useRef(0);
  const current = useRef(design);
  current.current = design;
  const [, setVersion] = useState(0);

  /** Quick successive edits (typing) share one undo step. */
  const commit = useCallback(
    (next: EmailDesign, discrete = false) => {
      const now = Date.now();
      if (discrete || now - lastPush.current > 800) {
        past.current = [...past.current.slice(-49), current.current];
        setVersion((v) => v + 1);
      }
      lastPush.current = now;
      future.current = [];
      current.current = next;
      onChange(next);
    },
    [onChange],
  );

  const step = (from: typeof past, to: typeof future) => {
    const next = from.current.pop();
    if (!next) return;
    to.current.push(current.current);
    current.current = next;
    lastPush.current = 0;
    onChange(next);
    setVersion((v) => v + 1);
  };

  const blocks = () => current.current.blocks;
  const withBlocks = (list: Block[], discrete = true) => commit({ ...current.current, blocks: list }, discrete);

  const add = (type: BlockType) => {
    const block = newBlock(type);
    const at = blocks().findIndex((b) => b.id === selectedId);
    const list = [...blocks()];
    list.splice(at < 0 ? list.length : at + 1, 0, block);
    withBlocks(list);
    setSelectedId(block.id);
    setSheet(null);
    setView('edit');
  };
  const patch = (id: string, change: Partial<Block>) => withBlocks(blocks().map((b) => (b.id === id ? { ...b, ...change } : b)), false);
  const move = (id: string, to: number) => {
    const list = [...blocks()];
    const from = list.findIndex((b) => b.id === id);
    if (from < 0 || to < 0 || to >= list.length || to === from) return;
    list.splice(to, 0, ...list.splice(from, 1));
    withBlocks(list);
  };
  const duplicate = (id: string) => {
    const list = [...blocks()];
    const i = list.findIndex((b) => b.id === id);
    const copy = { ...structuredClone(list[i]), id: newBlock(list[i].type).id };
    list.splice(i + 1, 0, copy);
    withBlocks(list);
    setSelectedId(copy.id);
  };
  const remove = (id: string) => {
    withBlocks(blocks().filter((b) => b.id !== id));
    setSelectedId(null);
  };

  const selected = design.blocks.find((b) => b.id === selectedId) ?? null;
  const palette = <EmailContentBlocks onAdd={add} allowHtml={Boolean(meta?.canUseCustomHtml)} />;
  const properties = (
    <EmailPropertiesPanel
      design={design}
      block={selected}
      onDesign={(p) => commit({ ...current.current, ...p }, true)}
      onBlock={(p) => selected && patch(selected.id, p)}
    />
  );

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex gap-1" role="group" aria-label="Editor view">
          <Btn small variant={view === 'edit' ? 'primary' : 'secondary'} aria-pressed={view === 'edit'} onClick={() => setView('edit')}>
            <PencilLine aria-hidden /> Editor
          </Btn>
          <Btn small variant={view === 'preview' ? 'primary' : 'secondary'} aria-pressed={view === 'preview'} onClick={() => setView('preview')}>
            <Eye aria-hidden /> Preview
          </Btn>
        </div>
        <Btn small aria-label="Undo" disabled={!past.current.length} onClick={() => step(past, future)}>
          <Undo2 aria-hidden />
        </Btn>
        <Btn small aria-label="Redo" disabled={!future.current.length} onClick={() => step(future, past)}>
          <Redo2 aria-hidden />
        </Btn>
        <span className="flex-1" />
        <Btn small className="xl:hidden" onClick={() => setSheet('blocks')}>
          <Plus aria-hidden /> Add block
        </Btn>
        <Btn small className="xl:hidden" onClick={() => setSheet('properties')}>
          <SlidersHorizontal aria-hidden /> Properties
        </Btn>
        {view === 'edit' ? (
          <Btn small className="hidden xl:inline-flex" aria-pressed={panel} onClick={() => setPanel((v) => !v)}>
            {panel ? <PanelRightClose aria-hidden /> : <PanelRightOpen aria-hidden />} {panel ? 'Hide' : 'Show'} properties
          </Btn>
        ) : null}
      </div>

      {view === 'preview' ? (
        <EmailPreview design={design} subject={subject} preheader={preheader} language={language} category={category} />
      ) : (
        <div className={cn('grid grid-cols-1 items-start gap-3', panel ? 'xl:grid-cols-[220px_minmax(0,1fr)_280px]' : 'xl:grid-cols-[220px_minmax(0,1fr)]')}>
          <aside className={cn(CARD, 'sticky top-20 hidden p-3 xl:block')}>{palette}</aside>
          <div className="min-w-0">
            <EmailCanvas
              design={design}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onChange={(id, props) => patch(id, { props })}
              onMove={move}
              onDuplicate={duplicate}
              onDelete={remove}
            />
          </div>
          {panel ? <aside className={cn(CARD, 'sticky top-20 hidden max-h-[calc(100dvh-6rem)] overflow-y-auto p-3 xl:block')}>{properties}</aside> : null}
        </div>
      )}

      <Modal open={sheet === 'blocks'} onClose={() => setSheet(null)} title="Add a block">
        {palette}
      </Modal>
      <Modal open={sheet === 'properties'} onClose={() => setSheet(null)} title="Properties">
        {properties}
      </Modal>
    </div>
  );
}
