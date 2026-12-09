'use client';

import { useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertTriangle,
  CheckCircle2,
  Mail,
  MessageSquare,
  SlidersHorizontal,
  Trash2,
  UserCog,
  X,
} from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site-contact';

const LOCAL_STORAGE_KEYS = [
  'al-tarteel-settings',
  'al-tarteel-bookmarks',
  'al-tarteel-hifz-local',
  'qp-daily-motivation-v1',
  'qp-tajweed-progress-v2',
  'qp-favorite-reciters',
  'qp-collection',
  'altarteel-compare-pin',
  'qp-recent-searches',
] as const;

/**
 * Direct, verified data-control actions for Section 5 of the Privacy Policy.
 * Clearly distinguishes browser-local storage from synced account data.
 */
export function DataControlActions() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cleared, setCleared] = useState(false);

  const handleClearLocalData = () => {
    try {
      for (const key of LOCAL_STORAGE_KEYS) {
        window.localStorage.removeItem(key);
      }
      setCleared(true);
      setDialogOpen(false);
    } catch {
      setDialogOpen(false);
    }
  };

  return (
    <div
      data-legal-no-print
      className="mt-5 rounded-lg border border-line bg-surface-2/50 p-4 sm:p-5"
    >
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
        Data &amp; Privacy Controls
      </p>
      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
        Manage your local browser preferences or optional synced account below. Clearing local
        reading data only affects this browser and does not delete an optional synced account.
      </p>

      {cleared && (
        <div
          role="status"
          className="mt-3 flex items-center gap-2 rounded-md border border-brand/30 bg-surface-3 px-3 py-2 text-xs font-medium text-brand dark:text-ink"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Local reading preferences, bookmarks, and progress stored in this browser have been
            cleared.
          </span>
        </div>
      )}

      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Link
          href="/settings"
          className="flex min-h-[44px] items-center gap-2.5 rounded-md border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-brand hover:text-brand"
        >
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <span>Manage reading preferences</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setCleared(false);
            setDialogOpen(true);
          }}
          className="flex min-h-[44px] items-center gap-2.5 rounded-md border border-line bg-surface px-3.5 py-2 text-start text-xs font-medium text-ink transition-colors hover:border-danger hover:text-danger"
        >
          <Trash2 className="h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
          <span>Clear local reading data</span>
        </button>

        <Link
          href="/profile"
          className="flex min-h-[44px] items-center gap-2.5 rounded-md border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-brand hover:text-brand"
        >
          <UserCog className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <span>Manage account information</span>
        </Link>

        <Link
          href="/contact"
          className="flex min-h-[44px] items-center gap-2.5 rounded-md border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-brand hover:text-brand"
        >
          <MessageSquare className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <span>Contact support</span>
        </Link>
      </div>

      {/* Account deletion request note (self-service account deletion is not yet in Profile) */}
      <div className="mt-3.5 border-t border-line pt-3 text-xs leading-relaxed text-ink-muted">
        <span className="font-semibold text-ink">Account deletion requests:</span>{' '}
        Self-service account deletion is not yet available inside Profile settings. To permanently
        delete an optional synced account and its server-stored bookmarks or progress, email{' '}
        <a
          href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Account Deletion Request — QuranPilot')}`}
          className="inline-flex items-center gap-1 font-semibold text-brand underline underline-offset-2 hover:opacity-80"
        >
          <Mail className="h-3 w-3 inline" aria-hidden="true" />
          {CONTACT_EMAIL}
        </a>{' '}
        from your registered address.
      </div>

      {/* Confirmation dialog for clearing browser-local storage */}
      <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
          <Dialog.Content
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-6 text-ink shadow-lg focus:outline-none"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-danger-surface text-danger">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </span>
                <Dialog.Title className="font-serif text-lg font-bold text-ink">
                  Clear local reading data?
                </Dialog.Title>
              </div>
              <Dialog.Close
                aria-label="Close dialog"
                className="flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface-2 hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            <Dialog.Description className="mt-3 text-sm leading-relaxed text-ink-2">
              This will permanently remove your locally saved reading settings, last-read position,
              local bookmarks, Hifz progress, and Tajweed progress from this browser.
            </Dialog.Description>
            <p className="mt-2 text-xs text-ink-muted">
              If you are signed into an optional account, your server-synced account data will not
              be deleted by this action.
            </p>

            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="min-h-[44px] rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="button"
                onClick={handleClearLocalData}
                className="min-h-[44px] rounded-lg bg-danger px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Clear browser data
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
