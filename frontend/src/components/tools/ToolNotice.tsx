import { Info, ShieldCheck } from 'lucide-react';
import type { UiDict } from '@/lib/i18n/ui/en';

/** Scholar-review disclaimer and the privacy promise. Shown on every tool page. */
export function ToolNotice({ t }: { t: UiDict['tools']['common'] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 print:hidden">
      <div className="qp-parchment flex gap-3 p-4">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[rgb(var(--qp-gold-text))]" aria-hidden />
        <div>
          <p className="text-sm font-bold text-ink">{t.disclaimerTitle}</p>
          <p className="mt-1 text-xs leading-5 text-ink-2">{t.disclaimer}</p>
        </div>
      </div>
      <div className="qp-card flex gap-3 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
        <p className="text-sm leading-6 text-ink-2">{t.privacyNote}</p>
      </div>
    </div>
  );
}
