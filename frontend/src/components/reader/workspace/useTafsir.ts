'use client';

import { useEffect, useMemo, useState } from 'react';
import { quranApi, type OfficialTafsir, type OfficialTafsirResource } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { useSettingsStore } from '@/stores/settingsStore';

const DEFAULT_RESOURCE_ID = 169; // Ibn Kathir (English), same default as the study panel
const LOCALE_LANGUAGE: Record<string, string> = {
  ur: 'urdu', fa: 'persian', ar: 'arabic', bn: 'bengali', ru: 'russian', id: 'indonesian', tr: 'turkish',
};
export const RTL_TAFSIR_LANGUAGES = new Set(['arabic', 'urdu', 'persian', 'farsi', 'pashto', 'kurdish']);

let resourcesRequest: Promise<OfficialTafsirResource[]> | null = null;
function loadResources() {
  resourcesRequest ??= quranApi.officialTafsirResources().catch((error) => {
    resourcesRequest = null;
    throw error;
  });
  return resourcesRequest;
}

/** Removes anything executable from the publisher's HTML before it is shown. */
function sanitize(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script, iframe, object, embed, link, style, form').forEach((n) => n.remove());
  doc.body.querySelectorAll('*').forEach((node) => {
    [...node.attributes].forEach((attr) => {
      if (attr.name.toLowerCase().startsWith('on') || attr.value.trim().toLowerCase().startsWith('javascript:')) {
        node.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
}

/** Published tafsir for one verse. Nothing is generated or summarised here. */
export function useTafsir(surahNumber: number, ayahNumber: number) {
  const { locale } = useT();
  const preferred = useSettingsStore((s) => s.tafsirSlug);
  const setPreferred = useSettingsStore((s) => s.setTafsirSlug);
  const [resources, setResources] = useState<OfficialTafsirResource[]>([]);
  const [result, setResult] = useState<{ key: string; data: OfficialTafsir | null; failed: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadResources()
      .then((list) => {
        if (!cancelled) setResources(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (!cancelled) setResources([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const resource = useMemo(() => {
    const language = LOCALE_LANGUAGE[locale] ?? 'english';
    return (
      resources.find((r) => r.slug === preferred || `qf-${r.id}` === preferred) ??
      (language === 'english' ? resources.find((r) => r.id === DEFAULT_RESOURCE_ID) : undefined) ??
      resources.find((r) => (r.language_name || '').toLowerCase() === language) ??
      resources.find((r) => r.id === DEFAULT_RESOURCE_ID)
    );
  }, [resources, preferred, locale]);

  const resourceId = resource?.id ?? DEFAULT_RESOURCE_ID;
  const key = `${surahNumber}:${ayahNumber}:${resourceId}`;

  useEffect(() => {
    let cancelled = false;
    // Short delay so a reciter moving verse to verse does not fire a request per tap.
    const timer = window.setTimeout(() => {
      quranApi
        .officialTafsir(surahNumber, ayahNumber, resourceId)
        .then((data) => {
          if (!cancelled) setResult({ key, data: data ?? null, failed: false });
        })
        .catch(() => {
          if (!cancelled) setResult({ key, data: null, failed: true });
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [key, surahNumber, ayahNumber, resourceId]);

  const current = result?.key === key ? result : null;
  const html = useMemo(() => (current?.data?.text ? sanitize(current.data.text) : ''), [current]);

  const sorted = useMemo(
    () => [...resources].sort((a, b) => (a.language_name || '').localeCompare(b.language_name || '') || a.name.localeCompare(b.name)),
    [resources],
  );

  return {
    resources: sorted,
    resource,
    resourceId,
    selectResource: (id: number) => {
      const found = resources.find((r) => r.id === id);
      if (found) setPreferred(found.slug || `qf-${found.id}`);
    },
    rtl: RTL_TAFSIR_LANGUAGES.has((resource?.language_name || '').toLowerCase()),
    html,
    loading: !current,
    failed: current?.failed ?? false,
  };
}
