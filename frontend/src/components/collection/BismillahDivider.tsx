import { ReaderBismillah } from '@/components/reader/ReaderBismillah';
import type { ContentLocale } from '@/lib/i18n/content-locales';

/** The shared verified Bismillah between two gold rules. Not counted as an ayah. */
export function BismillahDivider({ locale }: { locale: ContentLocale }) {
  const rule = 'h-px min-w-6 flex-1 bg-[rgb(var(--qr-gold)/0.6)]';
  return (
    <div className="flex items-center gap-3 sm:gap-6">
      <span aria-hidden className={rule} />
      <div className="min-w-0">
        <ReaderBismillah locale={locale} />
      </div>
      <span aria-hidden className={rule} />
    </div>
  );
}
