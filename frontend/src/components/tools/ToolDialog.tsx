'use client';

import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { cn } from '@/lib/utils';

/**
 * Themed modal. The content re-applies `qp-journey` because Radix portals render
 * outside the page wrapper that carries the theme variables.
 */
export function ToolDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  placement = 'center',
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  placement?: 'center' | 'bottom';
}) {
  const close = useUi().tools.common.close;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/55" />
        <Dialog.Content
          className={cn(
            'qp-journey fixed z-[91] flex max-h-[85dvh] flex-col border border-line bg-surface-raised text-ink shadow-xl outline-none',
            placement === 'bottom'
              ? 'inset-x-0 bottom-0 rounded-t-2xl pb-[env(safe-area-inset-bottom,0px)]'
              : 'start-1/2 top-1/2 w-[calc(100%-2rem)] max-w-xl -translate-y-1/2 rounded-2xl ltr:-translate-x-1/2 rtl:translate-x-1/2',
          )}
        >
          <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
            <div className="min-w-0">
              <Dialog.Title className="font-serif text-lg font-bold text-ink">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-0.5 text-xs text-ink-muted">{description}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label={close}
              className="-me-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-2 hover:bg-surface-3"
            >
              <X className="h-5 w-5" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
