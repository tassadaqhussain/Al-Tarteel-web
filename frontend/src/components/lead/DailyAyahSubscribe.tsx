'use client';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Mail, Sparkles, X } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { trackNewsletterSubscribe } from '@/lib/analytics';

const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const PROMPT_AT_KEY = 'quranpilot-subscribe-prompt-at';
const SUBSCRIBED_KEY = 'quranpilot-subscribed';

function SubscribeForm({
  source,
  locale = 'en',
  compact = false,
  cta,
  submittingLabel,
  onSuccess,
}: {
  source: string;
  locale?: string;
  compact?: boolean;
  cta?: string;
  submittingLabel?: string;
  onSuccess?: () => void;
}) {
  const sub = useUi().subscribe;
  const english = useAppLocale() === 'en';
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || status === 'submitting') return;

    setStatus('submitting');
    setMessage('');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), website, source, locale }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setStatus('error');
        setMessage((english && data.error) || sub.error);
        return;
      }
      setStatus('success');
      setMessage((english && data.message) || sub.success);
      setEmail('');
      try {
        localStorage.setItem(SUBSCRIBED_KEY, '1');
      } catch {}
      trackNewsletterSubscribe(source);
      onSuccess?.();
    } catch {
      setStatus('error');
      setMessage(sub.network);
    }
  };

  if (status === 'success') {
    return (
      <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
        {message}
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={compact ? 'mt-3 flex flex-col gap-2 sm:flex-row' : 'mt-4 flex flex-col gap-2 sm:flex-row'}
    >
      {/* Honeypot field for bots */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        aria-label={sub.emailAria}
        className="min-w-0 flex-1 rounded-lg border border-line bg-surface-app px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-[var(--accent)]"
      />
      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-brand-contrast transition hover:bg-[var(--accent)]/90 disabled:opacity-60"
      >
        {status === 'submitting' ? submittingLabel : cta}
      </button>
      {status === 'error' && message && (
        <p className="text-xs text-red-600 dark:text-red-400 sm:basis-full">{message}</p>
      )}
    </form>
  );
}

const SUBSCRIBE_CARD_COPY: Record<
  'en' | 'ur' | 'ps' | 'fa',
  { heading: string; body: string; cta: string; submitting: string }
> = {
  en: {
    heading: 'Get a daily ayah + reflection by email',
    body: 'One short Quran verse and a thoughtful reflection in your inbox each morning. Free, no spam, unsubscribe anytime.',
    cta: 'Subscribe',
    submitting: 'Subscribing…',
  },
  ur: {
    heading: 'روزانہ ایک آیت اور تدبر ای میل پر حاصل کریں',
    body: 'ہر صبح قرآن کریم کی ایک مختصر آیت اور مختصر تدبر آپ کے ان باکس میں۔ بالکل مفت، کسی بھی وقت رکنیت ختم کریں۔',
    cta: 'سبسکرائب کریں',
    submitting: 'جاری ہے…',
  },
  ps: {
    heading: 'هره ورځ یو آیت او تدبر په برېښنالیک کې ترلاسه کړئ',
    body: 'هر سهار ستاسو انباکس ته د قرآن کریم یو لنډ آیت او تدبر. وړیا، له کوم سپیم پرته.',
    cta: 'ګډون وکړئ',
    submitting: 'لېږل کېږي…',
  },
  fa: {
    heading: 'دریافت روزانه یک آیه و تدبر از طریق ایمیل',
    body: 'هر صبح یک آیه کوتاه قرآن کریم همراه با تدبر در صندوق ایمیل شما. رایگان و بدون هرزنامه.',
    cta: 'عضویت',
    submitting: 'در حال ثبت…',
  },
};

export function DailyAyahSubscribeCard({
  source,
  locale = 'en',
  className = '',
}: {
  source: string;
  locale?: 'en' | 'ur' | 'ps' | 'fa';
  className?: string;
}) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const status = useAuthStore((s) => s.status);
  const dict = useUi().subscribe;
  const copy = locale !== 'en' ? SUBSCRIBE_CARD_COPY[locale] : dict;

  if (status === 'loading' || isAuthenticated) return null;

  return (
    <section
      aria-label={copy.heading}
      className={`rounded-2xl border border-line bg-surface p-5 sm:p-6 ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
          <Mail className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-ink sm:text-lg">{copy.heading}</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">{copy.body}</p>
          <SubscribeForm source={source} locale={locale} cta={copy.cta} submittingLabel={copy.submitting} />
        </div>
      </div>
    </section>
  );
}

export function DailyAyahSlideIn() {
  const sub = useUi().subscribe;
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authStatus = useAuthStore((s) => s.status);
  const [visible, setVisible] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  const isExcludedPath =
    !pathname ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/forgot-password') ||
    pathname.startsWith('/reset-password');

  useEffect(() => {
    if (authStatus === 'loading' || isAuthenticated || isExcludedPath) return;

    try {
      if (localStorage.getItem(SUBSCRIBED_KEY) === '1') return;
      const lastPrompt = Number(localStorage.getItem(PROMPT_AT_KEY) || '0');
      if (lastPrompt && Date.now() - lastPrompt < COOLDOWN_MS) return;
    } catch {
      return;
    }

    let triggered = false;
    const show = () => {
      if (triggered) return;
      triggered = true;
      setVisible(true);
      try {
        localStorage.setItem(PROMPT_AT_KEY, String(Date.now()));
      } catch {}
    };

    const timer = window.setTimeout(show, 45_000);
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll > 0 && window.scrollY / maxScroll >= 0.5) {
        show();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [authStatus, isAuthenticated, isExcludedPath]);

  // The prompt floats over the page, so it steps aside while the footer is on screen.
  useEffect(() => {
    if (!visible) return;
    const footer = document.querySelector('[data-site-footer]');
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting));
    observer.observe(footer);
    return () => {
      observer.disconnect();
      setFooterInView(false);
    };
  }, [visible, pathname]);

  if (!visible || isAuthenticated || isExcludedPath) return null;

  return (
    <aside
      aria-label={sub.slideInAria}
      className={`fixed bottom-[calc(var(--qp-bottom-nav,0px)+var(--audio-bar-height,0px)+1rem)] left-4 right-4 z-[55] mx-auto max-w-sm rounded-2xl border border-line bg-surface p-4 shadow-xl sm:left-6 sm:right-auto sm:mx-0 ${
        footerInView ? '[&:not(:focus-within)]:invisible' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
          <Sparkles className="h-3.5 w-3.5" />
          {sub.slideInEyebrow}
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label={sub.dismiss}
          className="-m-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-surface-2 hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-1.5 text-sm font-bold text-ink">
        {sub.heading}
      </p>
      <p className="mt-0.5 text-xs text-ink-muted">
        {sub.slideInBody}
      </p>
      <SubscribeForm
        source="slide_in"
        compact
        cta={sub.cta}
        submittingLabel={sub.submitting}
        onSuccess={() => {
          window.setTimeout(() => setVisible(false), 1800);
        }}
      />
    </aside>
  );
}

