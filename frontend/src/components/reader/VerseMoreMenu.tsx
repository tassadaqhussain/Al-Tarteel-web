'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  BookMarked,
  BookOpen,
  Check,
  ClipboardCopy,
  Copy,
  NotebookPen,
  Share2,
  Code2,
  GraduationCap,
  Languages,
  MessageCircle,
  MessageSquarePlus,
  Pin,
  Repeat2,
  Search,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useT } from '@/lib/i18n';
import type { MessageKey } from '@/lib/i18n/messages';
import { useReaderCopy } from '@/components/i18n/useReaderCopy';

export type VerseMoreAction =
  | 'study'
  | 'copy-arabic'
  | 'copy-translation'
  | 'share'
  | 'note'
  | 'tafsir'
  | 'lessons'
  | 'reflections'
  | 'hadith'
  | 'related'
  | 'pin'
  | 'advanced-copy'
  | 'word-by-word'
  | 'repeat'
  | 'translations'
  | 'feedback'
  | 'embed'
  | 'settings';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAction: (action: VerseMoreAction) => void;
  wordByWordEnabled?: boolean;
  pinned?: boolean;
}

/** Everyday verse actions, shown first and labelled from the shared interface messages. */
const PRIMARY: { id: VerseMoreAction; icon: ReactNode; key: MessageKey }[] = [
  { id: 'study', icon: <BookOpen className="h-4 w-4" />, key: 'actStudy' },
  { id: 'copy-arabic', icon: <Copy className="h-4 w-4" />, key: 'actCopyArabic' },
  { id: 'copy-translation', icon: <Copy className="h-4 w-4" />, key: 'actCopyTranslation' },
  { id: 'share', icon: <Share2 className="h-4 w-4" />, key: 'actShare' },
  { id: 'note', icon: <NotebookPen className="h-4 w-4" />, key: 'actNote' },
];

const ITEMS: {
  id: Exclude<VerseMoreAction, 'study' | 'copy-arabic' | 'copy-translation' | 'share' | 'note'>;
  icon: ReactNode;
}[] = [
  { id: 'tafsir', icon: <BookOpen className="h-4 w-4" /> },
  { id: 'lessons', icon: <GraduationCap className="h-4 w-4" /> },
  { id: 'reflections', icon: <MessageCircle className="h-4 w-4" /> },
  { id: 'hadith', icon: <BookMarked className="h-4 w-4" /> },
  { id: 'related', icon: <BookMarked className="h-4 w-4" /> },
  { id: 'pin', icon: <Pin className="h-4 w-4" /> },
  { id: 'advanced-copy', icon: <ClipboardCopy className="h-4 w-4" /> },
  { id: 'word-by-word', icon: <Search className="h-4 w-4" /> },
  { id: 'repeat', icon: <Repeat2 className="h-4 w-4" /> },
  { id: 'translations', icon: <Languages className="h-4 w-4" /> },
  { id: 'feedback', icon: <MessageSquarePlus className="h-4 w-4" /> },
  { id: 'embed', icon: <Code2 className="h-4 w-4" /> },
  { id: 'settings', icon: <Settings className="h-4 w-4" /> },
];

export function VerseMoreMenu({
  open,
  onOpenChange,
  onAction,
  wordByWordEnabled = false,
  pinned = false,
}: Props) {
  const { t } = useT();
  const copy = useReaderCopy().verseMenu;
  const ref = useRef<HTMLDivElement>(null);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) onOpenChange(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <>
      {/* Phone: bottom sheet with a tap-to-close backdrop. sm+: popover beside the verse number. */}
      <div className="fixed inset-0 z-[79] bg-black/30 sm:hidden" aria-hidden onClick={() => onOpenChange(false)} />
      <div
        ref={ref}
        role="menu"
        aria-label={copy.menuAriaLabel}
        className="fixed inset-x-0 bottom-0 z-[80] max-h-[75vh] overflow-y-auto rounded-t-2xl border-t border-line bg-surface pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)] pt-2 sm:absolute sm:inset-x-auto sm:bottom-auto sm:start-0 sm:top-full sm:mt-2 sm:max-h-none sm:w-60 sm:overflow-hidden sm:rounded-xl sm:border sm:py-1.5 sm:pb-1.5"
      >
        <div className="mx-auto mb-1 h-1 w-10 rounded-full bg-line-strong sm:hidden" aria-hidden />
      {PRIMARY.map((item) => (
        <button
          key={item.id}
          type="button"
          role="menuitem"
          onClick={() => {
            onAction(item.id);
            onOpenChange(false);
          }}
          className="flex min-h-11 w-full items-center gap-3 px-3.5 py-2.5 text-start text-sm text-ink-2 transition-colors hover:bg-surface-2 sm:min-h-0"
        >
          <span className="flex h-5 w-5 items-center justify-center text-ink-muted">{item.icon}</span>
          <span className="flex-1">{t(item.key)}</span>
        </button>
      ))}
      <div className="my-1 border-t border-line-subtle" role="separator" />
      {ITEMS.map((item) => {
        const active =
          (item.id === 'word-by-word' && wordByWordEnabled) ||
          (item.id === 'pin' && pinned) ||
          (item.id === 'embed' && copiedEmbed);

        return (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            onClick={() => {
              if (item.id === 'embed') {
                setCopiedEmbed(true);
                window.setTimeout(() => setCopiedEmbed(false), 1500);
              }
              onAction(item.id);
              if (item.id !== 'embed') onOpenChange(false);
            }}
            className={cn(
              'flex min-h-11 w-full items-center gap-3 px-3.5 py-2.5 text-start text-sm text-ink-2 transition-colors hover:bg-surface-2 sm:min-h-0',
              active && 'text-[var(--accent)]'
            )}
          >
            <span className="flex h-5 w-5 items-center justify-center text-ink-muted">
              {item.id === 'embed' && copiedEmbed ? <Check className="h-4 w-4 text-emerald-500" /> : item.icon}
            </span>
            <span className="flex-1">{copy.labels[item.id]}</span>
            {(item.id === 'word-by-word' && wordByWordEnabled) || (item.id === 'pin' && pinned) ? (
              <Check className="h-3.5 w-3.5" aria-hidden />
            ) : null}
          </button>
        );
      })}
      </div>
    </>
  );
}
