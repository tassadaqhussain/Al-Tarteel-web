'use client';

import {
  BookOpen, Code2, Columns2, Heading, ImageIcon, LayoutList, Minus, MousePointerClick, PanelBottom, PanelTop, Quote,
  Share2, StretchVertical, Type, type LucideIcon,
} from 'lucide-react';
import type { Block, BlockType } from '@/lib/email-studio-api';

export const BLOCKS: { type: BlockType; label: string; icon: LucideIcon; props: () => Record<string, any> }[] = [
  { type: 'heading', label: 'Heading', icon: Heading, props: () => ({ text: 'Your heading', level: 2 }) },
  { type: 'paragraph', label: 'Paragraph', icon: Type, props: () => ({ html: '<p>Write your message here.</p>' }) },
  { type: 'image', label: 'Image', icon: ImageIcon, props: () => ({ src: '', alt: '', href: '' }) },
  { type: 'button', label: 'Button', icon: MousePointerClick, props: () => ({ label: 'Continue reading', url: '{{continue_reading_url}}' }) },
  { type: 'divider', label: 'Divider', icon: Minus, props: () => ({}) },
  { type: 'spacer', label: 'Spacer', icon: StretchVertical, props: () => ({ height: 24 }) },
  { type: 'verse', label: 'Quran verse', icon: BookOpen, props: () => ({ surah: 1, ayah: 1, translator: '' }) },
  { type: 'hadith', label: 'Hadith', icon: Quote, props: () => ({ arabic: '', text: '', source: '' }) },
  { type: 'features', label: 'Feature highlights', icon: LayoutList, props: () => ({ items: [{ title: 'Feature', text: 'What it does' }] }) },
  { type: 'social', label: 'Social links', icon: Share2, props: () => ({ links: [{ label: 'Website', url: '{{website_url}}' }] }) },
  { type: 'header', label: 'Header', icon: PanelTop, props: () => ({ title: 'Title', subtitle: '' }) },
  { type: 'footer', label: 'Footer', icon: PanelBottom, props: () => ({ text: 'May Allah bless your journey with the Quran.' }) },
  { type: 'columns', label: 'Two columns', icon: Columns2, props: () => ({ left: '<p>Left column</p>', right: '<p>Right column</p>' }) },
  { type: 'html', label: 'Custom HTML', icon: Code2, props: () => ({ html: '' }) },
];

export const blockInfo = (type: BlockType) => BLOCKS.find((b) => b.type === type)!;

export function newBlock(type: BlockType): Block {
  return { id: `b${Math.random().toString(36).slice(2, 10)}`, type, props: blockInfo(type).props(), style: {} };
}

export function EmailContentBlocks({ onAdd, allowHtml }: { onAdd: (type: BlockType) => void; allowHtml: boolean }) {
  return (
    <div>
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-3">Blocks</h2>
      <ul className="grid grid-cols-2 gap-1.5">
        {BLOCKS.filter((b) => b.type !== 'html' || allowHtml).map(({ type, label, icon: Icon }) => (
          <li key={type}>
            <button
              type="button"
              onClick={() => onAdd(type)}
              className="flex h-full w-full flex-col items-center gap-1 rounded-lg border border-line bg-surface px-1 py-2 text-center text-xs text-ink-2 hover:bg-surface-3"
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
