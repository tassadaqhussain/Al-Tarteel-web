'use client';

import type { Block, BlockStyle, EmailDesign } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { blockInfo } from './EmailContentBlocks';
import { PersonalizationPicker } from './PersonalizationPicker';
import { AREA, Btn, Field, FIELD, label as titleCase, useMeta } from './common';

const FONTS = ['georgia', 'arial', 'verdana', 'tahoma', 'trebuchet', 'times', 'system'];

function Num({ label, value, onChange, min, max, step = 1 }: { label: string; value?: number; onChange: (v?: number) => void; min: number; max: number; step?: number }) {
  return (
    <Field label={label}>
      <input
        type="number"
        className={FIELD}
        min={min}
        max={max}
        step={step}
        value={value ?? ''}
        placeholder="Auto"
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
      />
    </Field>
  );
}

function Color({ label, value, onChange, fallback }: { label: string; value?: string; onChange: (v?: string) => void; fallback: string }) {
  return (
    <div>
      <span className="mb-1 block text-xs font-medium text-ink-2">{label}</span>
      <div className="flex items-center gap-1">
        <input type="color" aria-label={label} className="h-9 w-12 cursor-pointer rounded-lg border border-line bg-surface p-1" value={value ?? fallback} onChange={(e) => onChange(e.target.value)} />
        {value ? (
          <Btn small variant="ghost" onClick={() => onChange(undefined)}>
            Reset
          </Btn>
        ) : (
          <span className="text-xs text-ink-3">Default</span>
        )}
      </div>
    </div>
  );
}

function Text({ label, value, onChange, hint, variables }: { label: string; value: string; onChange: (v: string) => void; hint?: string; variables?: boolean }) {
  return (
    <div className="space-y-1">
      <Field label={label} hint={hint}>
        <input className={FIELD} dir="auto" value={value} onChange={(e) => onChange(e.target.value)} />
      </Field>
      {variables ? <PersonalizationPicker onPick={(token) => onChange(label.toLowerCase().includes('address') ? token : `${value}${token}`)} /> : null}
    </div>
  );
}

export function EmailPropertiesPanel({
  design,
  block,
  onDesign,
  onBlock,
}: {
  design: EmailDesign;
  block: Block | null;
  onDesign: (patch: Partial<EmailDesign>) => void;
  onBlock: (patch: Partial<Block>) => void;
}) {
  const meta = useMeta();

  if (!block) {
    return (
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-3">Email</h2>
        <Field label="Layout" hint="Branded uses your header from Email Settings.">
          <select className={FIELD} value={design.layout} onChange={(e) => onDesign({ layout: e.target.value })}>
            <option value="branded">Branded</option>
            {meta?.layouts.map((l) => (
              <option key={l} value={l}>
                {titleCase(l)}
              </option>
            ))}
          </select>
        </Field>
        <Num label="Content width (px)" value={design.contentWidth} min={480} max={700} step={10} onChange={(v) => onDesign({ contentWidth: v ?? 600 })} />
        <p className="text-xs text-ink-3">Select a block to edit its properties.</p>
      </div>
    );
  }

  const p = block.props;
  const s = block.style;
  const set = (patch: Record<string, any>) => onBlock({ props: { ...p, ...patch } });
  const style = (patch: Partial<BlockStyle>) => onBlock({ style: { ...s, ...patch } });
  const hasText = !['image', 'divider', 'spacer'].includes(block.type);

  const list = (key: 'items' | 'links', blank: Record<string, string>, fields: { name: string; label: string }[], max: number) => (
    <div className="space-y-2">
      {p[key].map((item: Record<string, string>, i: number) => (
        <div key={i} className="space-y-1 rounded-lg border border-line p-2">
          {fields.map((f) => (
            <input
              key={f.name}
              aria-label={`${f.label} ${i + 1}`}
              placeholder={f.label}
              className={FIELD}
              value={item[f.name] ?? ''}
              onChange={(e) => set({ [key]: p[key].map((it: object, j: number) => (j === i ? { ...it, [f.name]: e.target.value } : it)) })}
            />
          ))}
          <Btn small variant="ghost" onClick={() => set({ [key]: p[key].filter((_: unknown, j: number) => j !== i) })}>
            Remove
          </Btn>
        </div>
      ))}
      <Btn small disabled={p[key].length >= max} onClick={() => set({ [key]: [...p[key], blank] })}>
        Add item
      </Btn>
    </div>
  );

  return (
    <div className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-3">{blockInfo(block.type).label}</h2>

      {block.type === 'heading' ? (
        <Field label="Level">
          <select className={FIELD} value={p.level} onChange={(e) => set({ level: Number(e.target.value) })}>
            <option value={1}>Large</option>
            <option value={2}>Medium</option>
            <option value={3}>Small</option>
          </select>
        </Field>
      ) : null}
      {block.type === 'image' ? (
        <>
          <Text label="Image address" value={p.src} onChange={(src) => set({ src })} hint="A public https image." />
          <Text label="Alternative text" value={p.alt} onChange={(alt) => set({ alt })} hint="Read aloud and shown when images are blocked." />
          <Text label="Link address (optional)" value={p.href} onChange={(href) => set({ href })} variables />
          <Num label="Width (%)" value={s.width} min={10} max={100} onChange={(width) => style({ width })} />
        </>
      ) : null}
      {block.type === 'button' ? (
        <>
          <Text label="Button text" value={p.label} onChange={(v) => set({ label: v })} />
          <Text label="Button address" value={p.url} onChange={(url) => set({ url })} variables />
          <div className="grid grid-cols-2 gap-2">
            <Color label="Button color" value={s.buttonColor} fallback="#08664F" onChange={(buttonColor) => style({ buttonColor })} />
            <Color label="Button text color" value={s.buttonTextColor} fallback="#ffffff" onChange={(buttonTextColor) => style({ buttonTextColor })} />
          </div>
        </>
      ) : null}
      {block.type === 'spacer' ? <Num label="Height (px)" value={p.height} min={4} max={96} onChange={(height) => set({ height: height ?? 24 })} /> : null}
      {block.type === 'verse' ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Num label="Surah" value={p.surah} min={1} max={114} onChange={(surah) => set({ surah: surah ?? 1 })} />
            <Num label="Ayah" value={p.ayah} min={1} max={286} onChange={(ayah) => set({ ayah: ayah ?? 1 })} />
          </div>
          <Field label="Translation" hint="Verse text and translation come from the Quran database.">
            <select className={FIELD} value={p.translator} onChange={(e) => set({ translator: e.target.value })}>
              <option value="">Default</option>
              {meta?.translators.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name} ({t.languageCode})
                </option>
              ))}
            </select>
          </Field>
        </>
      ) : null}
      {block.type === 'features' ? list('items', { title: '', text: '' }, [{ name: 'title', label: 'Title' }, { name: 'text', label: 'Description' }], 6) : null}
      {block.type === 'social' ? list('links', { label: '', url: '' }, [{ name: 'label', label: 'Label' }, { name: 'url', label: 'https://…' }], 8) : null}
      {block.type === 'html' ? (
        <Field label="HTML" hint={meta?.canUseCustomHtml ? 'Scripts and unsafe markup are removed on save.' : 'Only authorized administrators can change this.'}>
          <textarea className={cn(AREA, 'font-mono text-xs')} rows={10} value={p.html} readOnly={!meta?.canUseCustomHtml} onChange={(e) => set({ html: e.target.value })} />
        </Field>
      ) : null}

      <div className="space-y-3 border-t border-line pt-3">
        {hasText ? (
          <>
            <Field label="Font family">
              <select className={FIELD} value={s.fontFamily ?? ''} onChange={(e) => style({ fontFamily: e.target.value || undefined })}>
                <option value="">Default</option>
                {FONTS.map((f) => (
                  <option key={f} value={f}>
                    {titleCase(f)}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Num label="Font size" value={s.fontSize} min={10} max={48} onChange={(fontSize) => style({ fontSize })} />
              <Field label="Weight">
                <select className={FIELD} value={s.fontWeight ?? ''} onChange={(e) => style({ fontWeight: e.target.value ? Number(e.target.value) : undefined })}>
                  <option value="">Default</option>
                  <option value={400}>Regular</option>
                  <option value={600}>Semibold</option>
                  <option value={700}>Bold</option>
                </select>
              </Field>
              <Num label="Line height" value={s.lineHeight} min={1} max={2.4} step={0.1} onChange={(lineHeight) => style({ lineHeight })} />
              <Color label="Text color" value={s.color} fallback="#17232F" onChange={(color) => style({ color })} />
            </div>
          </>
        ) : null}
        <div className="grid grid-cols-2 gap-2">
          <Field label="Alignment">
            <select className={FIELD} value={s.align ?? ''} onChange={(e) => style({ align: (e.target.value || undefined) as BlockStyle['align'] })}>
              <option value="">Automatic</option>
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </Field>
          <Color label="Background" value={s.background} fallback="#ffffff" onChange={(background) => style({ background })} />
          <Num label="Padding" value={s.padding} min={0} max={64} onChange={(padding) => style({ padding })} />
          <Num label="Margin" value={s.margin} min={0} max={64} onChange={(margin) => style({ margin })} />
          <Num label="Corner radius" value={s.radius} min={0} max={32} onChange={(radius) => style({ radius })} />
        </div>
      </div>
    </div>
  );
}
