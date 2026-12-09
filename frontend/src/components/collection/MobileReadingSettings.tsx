'use client';

import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { CollectionAudioQueue } from './CollectionAudioQueue';
import { ReadingPreferences } from './ReadingPreferences';

/** Bottom sheet holding the desktop sidebar's settings and queue on phones. */
export function MobileReadingSettings() {
  const c = useUi().collection;
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-medium text-ink-2"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        <span className="max-[380px]:sr-only">{c.settingsShort}</span>
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="qp-journey max-h-[88dvh] overflow-y-auto rounded-t-2xl bg-surface-raised px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5"
        >
          <SheetTitle className="font-serif text-lg font-bold text-ink">{c.settings}</SheetTitle>
          <SheetDescription className="sr-only">{c.settings}</SheetDescription>
          <div className="mt-4 space-y-6">
            <ReadingPreferences />
            <CollectionAudioQueue />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
