'use client';

import { useCallback } from 'react';
import { useRequireAuth } from '@/components/auth/AuthProvider';
import { usersApi } from '@/lib/api';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import type { StudyVerse } from '@/stores/studyStore';

/**
 * Bookmark and note actions for one verse, shared by the ayah row and the
 * reading companion so both write to the same store and account endpoints.
 */
export function useVerseBookmark(verse: StudyVerse) {
  const entry = useBookmarksStore((s) => s.bookmarks.find((b) => b.ayahId === verse.ayahId));
  const requireAuth = useRequireAuth();

  const addLocal = useCallback(
    (note: string) =>
      useBookmarksStore.getState().add({
        ayahId: verse.ayahId,
        surahNumber: verse.surahNumber,
        surahName: verse.surahName,
        ayahNumber: verse.ayahNumber,
        textUthmani: verse.textUthmani,
        translation: verse.translation,
        note,
        color: 'gold',
      }),
    [verse],
  );

  const toggle = useCallback(
    (onError?: () => void) => {
      requireAuth(
        async () => {
          const store = useBookmarksStore.getState();
          if (store.isBookmarked(verse.ayahId)) {
            store.remove(verse.ayahId);
            // Optimistic local remove is kept; the next login sync reconciles.
            await usersApi.removeBookmark(verse.ayahId).catch(() => null);
            return;
          }
          addLocal('');
          try {
            await usersApi.addBookmark(verse.ayahId);
          } catch {
            useBookmarksStore.getState().remove(verse.ayahId);
            onError?.();
          }
        },
        { key: `bookmark:${verse.ayahId}` },
      );
    },
    [addLocal, requireAuth, verse.ayahId],
  );

  const saveNote = useCallback(
    (note: string, onDone: (ok: boolean) => void) => {
      requireAuth(
        async () => {
          const store = useBookmarksStore.getState();
          if (store.isBookmarked(verse.ayahId)) store.updateNote(verse.ayahId, note);
          else addLocal(note);
          try {
            await usersApi.addBookmark(verse.ayahId, note);
            onDone(true);
          } catch {
            onDone(false);
          }
        },
        { key: `note-save:${verse.ayahId}` },
      );
    },
    [addLocal, requireAuth, verse.ayahId],
  );

  return { bookmarked: Boolean(entry), note: entry?.note ?? '', toggle, saveNote };
}
