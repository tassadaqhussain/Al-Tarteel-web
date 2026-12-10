/**
 * Structured email format (version 1). Templates saved before it keep their
 * layout + body + button columns; `legacyDesign` reads them as blocks.
 */
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { EMAIL_LAYOUTS, escapeHtml, type EmailLayout } from '../../mail/user-email.template';
import { htmlToText, safeUrl, sanitizeHtml } from './sanitize';

export const BLOCK_TYPES = [
  'heading', 'paragraph', 'image', 'button', 'divider', 'spacer', 'verse', 'hadith', 'features', 'social', 'header',
  'footer', 'columns', 'html',
] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

export const FONTS = ['georgia', 'arial', 'verdana', 'tahoma', 'trebuchet', 'times', 'system'] as const;

export type BlockStyle = {
  fontFamily?: (typeof FONTS)[number];
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  background?: string;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  padding?: number;
  margin?: number;
  radius?: number;
  buttonColor?: string;
  buttonTextColor?: string;
  width?: number;
};

export type Block = { id: string; type: BlockType; props: Record<string, any>; style: BlockStyle };

export type EmailDesign = {
  version: 1;
  layout: 'branded' | EmailLayout;
  contentWidth: number;
  blocks: Block[];
};

const MAX_BLOCKS = 60;
const MAX_BYTES = 200_000;
const COLOR = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i;

const text = (v: unknown, max: number) => String(v ?? '').slice(0, max);
const url = (v: unknown, image = false) => (v ? safeUrl(String(v), { image }) ?? '' : '');
const num = (v: unknown, min: number, max: number) => {
  const n = Number(v);
  return v === undefined || v === null || v === '' || !Number.isFinite(n) ? undefined : Math.min(max, Math.max(min, n));
};

function style(input: any): BlockStyle {
  const s = input ?? {};
  const color = (v: unknown) => (typeof v === 'string' && COLOR.test(v) ? v : undefined);
  const out: BlockStyle = {
    fontFamily: FONTS.includes(s.fontFamily) ? s.fontFamily : undefined,
    fontSize: num(s.fontSize, 10, 48),
    fontWeight: num(s.fontWeight, 300, 800),
    color: color(s.color),
    background: color(s.background),
    align: ['left', 'center', 'right'].includes(s.align) ? s.align : undefined,
    lineHeight: num(s.lineHeight, 1, 2.4),
    padding: num(s.padding, 0, 64),
    margin: num(s.margin, 0, 64),
    radius: num(s.radius, 0, 32),
    buttonColor: color(s.buttonColor),
    buttonTextColor: color(s.buttonTextColor),
    width: num(s.width, 10, 100),
  };
  return JSON.parse(JSON.stringify(out)) as BlockStyle;
}

function props(type: BlockType, p: any): Record<string, any> {
  switch (type) {
    case 'heading':
      return { text: text(p.text, 300), level: p.level === 3 ? 3 : p.level === 1 ? 1 : 2 };
    case 'paragraph':
      return { html: sanitizeHtml(p.html) };
    case 'image':
      return { src: url(p.src, true), alt: text(p.alt, 200), href: url(p.href) };
    case 'button':
      return { label: text(p.label, 80), url: url(p.url) };
    case 'spacer':
      return { height: num(p.height, 4, 96) ?? 24 };
    case 'verse':
      return {
        surah: num(p.surah, 1, 114) ?? 1,
        ayah: num(p.ayah, 1, 286) ?? 1,
        translator: text(p.translator, 100),
        // Filled from the database on save; client-sent Quran text is discarded there.
        arabic: text(p.arabic, 6000),
        translation: text(p.translation, 6000),
        reference: text(p.reference, 200),
      };
    case 'hadith':
      return { arabic: text(p.arabic, 3000), text: text(p.text, 3000), source: text(p.source, 200) };
    case 'features':
      return {
        items: (Array.isArray(p.items) ? p.items : []).slice(0, 6).map((i: any) => ({
          title: text(i?.title, 120),
          text: text(i?.text, 300),
        })),
      };
    case 'social':
      return {
        links: (Array.isArray(p.links) ? p.links : []).slice(0, 8).map((l: any) => ({
          label: text(l?.label, 40),
          url: url(l?.url),
        })),
      };
    case 'header':
      return { title: text(p.title, 120), subtitle: text(p.subtitle, 200) };
    case 'footer':
      return { text: text(p.text, 500) };
    case 'columns':
      return { left: sanitizeHtml(p.left), right: sanitizeHtml(p.right) };
    case 'html':
      return { html: sanitizeHtml(p.html) };
    default:
      return {};
  }
}

export function emptyDesign(): EmailDesign {
  return { version: 1, layout: 'branded', contentWidth: 600, blocks: [] };
}

/**
 * Validates and sanitizes a design from the client. Custom HTML blocks may only
 * be added or changed by authorized admins; others keep existing ones as saved.
 */
export function normalizeDesign(input: any, opts: { allowHtml: boolean; previous?: EmailDesign | null }): EmailDesign {
  if (!input || typeof input !== 'object' || !Array.isArray(input.blocks)) {
    throw new BadRequestException('Invalid email design.');
  }
  if (input.blocks.length > MAX_BLOCKS) throw new BadRequestException(`An email can have at most ${MAX_BLOCKS} blocks.`);
  if (JSON.stringify(input).length > MAX_BYTES) throw new BadRequestException('Email content is too large.');

  const seen = new Set<string>();
  const blocks: Block[] = input.blocks.map((raw: any, index: number) => {
    if (!BLOCK_TYPES.includes(raw?.type)) throw new BadRequestException(`Unknown block type: ${text(raw?.type, 40)}`);
    let id = text(raw.id, 40).replace(/[^a-zA-Z0-9_-]/g, '') || `b${index}`;
    while (seen.has(id)) id = `${id}x`;
    seen.add(id);
    const block: Block = { id, type: raw.type, props: props(raw.type, raw.props ?? {}), style: style(raw.style) };
    if (block.type === 'html' && !opts.allowHtml) {
      const kept = opts.previous?.blocks.some((b) => b.type === 'html' && b.props.html === block.props.html);
      if (!kept) throw new ForbiddenException('Only authorized administrators can add or change custom HTML.');
    }
    return block;
  });

  return {
    version: 1,
    layout: (EMAIL_LAYOUTS as readonly string[]).includes(input.layout) ? input.layout : 'branded',
    contentWidth: num(input.contentWidth, 480, 700) ?? 600,
    blocks,
  };
}

export function legacyDesign(template: { layout: string; body: string; ctaLabel?: string | null; ctaUrl?: string | null }): EmailDesign {
  const paragraphs = template.body
    .trim()
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const blocks: Block[] = paragraphs.map((p, i) => ({
    id: `p${i}`,
    type: 'paragraph',
    props: { html: `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>` },
    style: {},
  }));
  if (template.ctaLabel) {
    blocks.push({ id: 'cta', type: 'button', props: { label: template.ctaLabel, url: template.ctaUrl ?? '' }, style: {} });
  }
  const layout = (EMAIL_LAYOUTS as readonly string[]).includes(template.layout) ? (template.layout as EmailLayout) : 'classic';
  return { version: 1, layout, contentWidth: 600, blocks };
}

export function designText(design: EmailDesign): string {
  return design.blocks
    .map(({ type, props: p }) => {
      switch (type) {
        case 'heading':
          return p.text;
        case 'paragraph':
        case 'html':
          return htmlToText(p.html);
        case 'image':
          return p.alt ? `[${p.alt}]` : '';
        case 'button':
          return p.label ? `${p.label}: ${p.url}` : '';
        case 'divider':
          return '—';
        case 'verse':
          return [p.arabic, p.translation, p.reference].filter(Boolean).join('\n');
        case 'hadith':
          return [p.arabic, p.text, p.source].filter(Boolean).join('\n');
        case 'features':
          return p.items.map((i: any) => `• ${i.title}: ${i.text}`).join('\n');
        case 'social':
          return p.links.map((l: any) => `${l.label}: ${l.url}`).join('\n');
        case 'header':
          return [p.title, p.subtitle].filter(Boolean).join('\n');
        case 'footer':
          return p.text;
        case 'columns':
          return [htmlToText(p.left), htmlToText(p.right)].filter(Boolean).join('\n\n');
        default:
          return '';
      }
    })
    .filter(Boolean)
    .join('\n\n');
}

/** Every string a recipient could see, for checking personalization variables. */
export function designStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value && typeof value === 'object') return Object.values(value).flatMap(designStrings);
  return [];
}

/** Content problems that must be fixed before sending. */
export function designProblems(design: EmailDesign): { content: string[]; links: string[] } {
  const content: string[] = [];
  const links: string[] = [];
  if (!designText(design).trim()) content.push('The email has no content.');
  design.blocks.forEach((b, i) => {
    const where = `Block ${i + 1} (${b.type})`;
    if (b.type === 'button') {
      if (!b.props.label) content.push(`${where}: the button has no text.`);
      if (!b.props.url) links.push(`${where}: the button has no valid link.`);
    }
    if (b.type === 'image' && !b.props.src) links.push(`${where}: the image has no valid https address.`);
    if (b.type === 'image' && b.props.src && !b.props.alt) content.push(`${where}: add alternative text to the image.`);
    if (b.type === 'hadith' && b.props.text && !b.props.source) content.push(`${where}: a hadith needs its source.`);
    if (b.type === 'verse' && !b.props.arabic) content.push(`${where}: the verse was not found.`);
    if (b.type === 'social') {
      for (const l of b.props.links) if (l.label && !l.url) links.push(`${where}: "${l.label}" has no valid link.`);
    }
    const html = `${b.props.html ?? ''}${b.props.left ?? ''}${b.props.right ?? ''}`;
    if (/<a(?![^>]*\shref=)[^>]*>/i.test(html)) links.push(`${where}: a link has no valid address.`);
  });
  return { content, links };
}
