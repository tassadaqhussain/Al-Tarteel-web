'use client';
import { localizeHref } from '@/lib/i18n/localize-href';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import Link from '@/components/i18n/LocaleLink';
import { useRouter } from 'next/navigation';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Loader2, ShieldCheck } from 'lucide-react';
import { donationsApi } from '@/lib/api';
import { trackBeginCheckout } from '@/lib/analytics';
import {
  countryFromCurrency,
  formatDonateAmount,
  loadDonateDraft,
  type DonateDraft,
  type DonorInfo,
} from '@/lib/donate-draft';
import { StripeDonatePayment } from '@/components/donate/StripeDonatePayment';
import { cn } from '@/lib/utils';

const COUNTRIES = [
  'Pakistan',
  'United States',
  'United Kingdom',
  'Germany',
  'France',
  'Canada',
  'Australia',
  'United Arab Emirates',
  'Saudi Arabia',
  'Other',
];

const COUNTRY_CODES: Record<string, string> = {
  Pakistan: 'PK',
  'United States': 'US',
  'United Kingdom': 'GB',
  Germany: 'DE',
  France: 'FR',
  Canada: 'CA',
  Australia: 'AU',
  'United Arab Emirates': 'AE',
  'Saudi Arabia': 'SA',
};

const fieldClass =
  'w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15';

export function DonateCheckoutForm() {
  const router = useRouter();
  const ui = useUi();
  const dn = ui.donate;
  const loadingLabel = ui.common.loading;
  const locale = useAppLocale();
  const english = locale === 'en';
  const countryName = (name: string) => {
    if (name === 'Other') return dn.otherCountry;
    const code = COUNTRY_CODES[name];
    if (english || !code) return name;
    try {
      return new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? name;
    } catch {
      return name;
    }
  };
  const modeText = (mode: DonateDraft['mode'], interval?: DonateDraft['interval']) =>
    mode === 'once'
      ? dn.oneTimeLabel
      : interval === 'week'
        ? dn.weekly
        : interval === 'year'
          ? dn.yearly
          : dn.monthly;
  const [draft, setDraft] = useState<DonateDraft | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [publishableKey, setPublishableKey] = useState<string | null>(null);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<DonorInfo>({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    zip: '',
    city: '',
    state: '',
    country: 'United States',
    hideName: false,
    asOrganization: false,
    organizationName: '',
  });

  useEffect(() => {
    const loaded = loadDonateDraft();
    if (!loaded) {
      router.replace(localizeHref(locale, '/donate'));
      return;
    }
    setDraft(loaded);
    setInfo((prev) => ({ ...prev, country: countryFromCurrency(loaded.currency) }));
  }, [router, locale]);

  useEffect(() => {
    donationsApi
      .config()
      .then((cfg) => {
        const demo = Boolean(cfg.demoMode || !cfg.configured || !cfg.publishableKey);
        setDemoMode(demo);
        setPublishableKey(cfg.publishableKey);
      })
      .catch(() => {
        setDemoMode(true);
        setPublishableKey(null);
      })
      .finally(() => setConfigLoaded(true));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('canceled') === '1') {
      setStep(2);
      setError(dn.checkoutCanceled);
      params.delete('canceled');
      const qs = params.toString();
      window.history.replaceState({}, '', qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
    }
  }, []);

  const summary = useMemo(() => {
    if (!draft) return '';
    return `${formatDonateAmount(draft.amount, draft.currency)} / ${modeText(draft.mode, draft.interval)}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, dn]);

  const setPaymentError = useCallback((message: string) => {
    setError(message || null);
  }, []);

  const onSubmitInfo = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!info.firstName.trim() || !info.lastName.trim() || !info.email.trim()) {
      setError(dn.missingInfo);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) {
      setError(dn.invalidEmail);
      return;
    }
    if (draft) {
      trackBeginCheckout({ value: draft.amount, currency: draft.currency });
    }
    setStep(2);
  };

  /** Demo / fallback when Stripe keys are missing */
  const completeDemoPayment = async () => {
    if (!draft) return;
    setError(null);
    setLoading(true);
    try {
      const intent = await donationsApi.paymentIntent({
        amount: draft.amount,
        currency: draft.currency,
        mode: draft.mode,
        interval: draft.mode === 'recurring' ? draft.interval : undefined,
        dedicate: draft.dedicate,
        dedicationName: draft.dedicationName,
        customerEmail: info.email.trim(),
        customerName: `${info.firstName.trim()} ${info.lastName.trim()}`.trim(),
        country: info.country,
        hideName: info.hideName,
        asOrganization: info.asOrganization,
        organizationName: info.asOrganization ? info.organizationName?.trim() : undefined,
        address: info.address.trim() || undefined,
        city: info.city.trim() || undefined,
        state: info.state.trim() || undefined,
        zip: info.zip.trim() || undefined,
      });
      router.push(localizeHref(locale, `/donate/success?payment_intent=${intent.paymentIntentId}&demo=1`));
    } catch (err) {
      setError((english && err instanceof Error && err.message) || dn.demoFailed);
      setLoading(false);
    }
  };

  if (!draft || !configLoaded) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-ink-muted">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {loadingLabel}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-2 pb-16">
      <header className="sticky top-0 z-40 border-b border-line bg-surface">
        <div className="relative mx-auto flex h-14 max-w-3xl items-center px-4 sm:px-6">
          <Link
            href="/donate"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink-3 hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" /> {dn.back}
          </Link>
          <p className="pointer-events-none absolute inset-x-0 text-center text-sm font-extrabold tracking-[0.14em] text-ink">
            QURANPILOT
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-8 sm:px-6">
        <div className="overflow-hidden rounded-2xl bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.08)]">
          <div className="flex items-start justify-between gap-4 border-b border-line-subtle px-5 py-4 sm:px-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{dn.checkout}</p>
              <h1 className="mt-1 text-lg font-bold text-ink">{dn.completeTitle}</h1>
              {demoMode && (
                <p className="mt-2 inline-flex rounded-full bg-warning-surface px-2.5 py-0.5 text-[11px] font-semibold text-warning">
                  {dn.demoPayment}
                </p>
              )}
            </div>
            <p className="shrink-0 text-right text-sm font-semibold text-ink">{summary}</p>
          </div>

          <div className="flex items-center gap-2 border-b border-line-subtle px-5 py-4 sm:px-7">
            {[
              { n: 1, label: dn.yourInfo },
              { n: 2, label: dn.payment },
            ].map((s, i) => {
              const active = step === s.n;
              const done = step > s.n;
              return (
                <div key={s.n} className="flex min-w-0 flex-1 items-center gap-2">
                  <div
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      active || done ? 'bg-[var(--accent)] text-brand-contrast' : 'bg-line text-ink-muted'
                    )}
                  >
                    {s.n}
                  </div>
                  <span
                    className={cn(
                      'truncate text-sm font-medium',
                      active ? 'text-ink' : 'text-ink-muted'
                    )}
                  >
                    {s.label}
                  </span>
                  {i === 0 && <div className="mx-1 h-px flex-1 bg-line" />}
                </div>
              );
            })}
          </div>

          {step === 1 ? (
            <form onSubmit={onSubmitInfo} className="px-5 py-6 sm:px-7">
              <h2 className="text-base font-bold text-ink">{dn.yourInfo}</h2>
              <p className="mt-1 text-sm text-ink-muted">
                {dn.nextStripe}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-2">{dn.firstName}</span>
                  <input
                    required
                    value={info.firstName}
                    onChange={(e) => setInfo((p) => ({ ...p, firstName: e.target.value }))}
                    className={fieldClass}
                    autoComplete="given-name"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-2">{dn.lastName}</span>
                  <input
                    required
                    value={info.lastName}
                    onChange={(e) => setInfo((p) => ({ ...p, lastName: e.target.value }))}
                    className={fieldClass}
                    autoComplete="family-name"
                  />
                </label>
              </div>

              <label className="mt-3 block text-sm">
                <span className="mb-1.5 block font-medium text-ink-2">{dn.email}</span>
                <input
                  required
                  type="email"
                  value={info.email}
                  onChange={(e) => setInfo((p) => ({ ...p, email: e.target.value }))}
                  className={fieldClass}
                  autoComplete="email"
                />
              </label>

              <label className="mt-3 block text-sm">
                <span className="mb-1.5 block font-medium text-ink-2">{dn.address}</span>
                <input
                  value={info.address}
                  onChange={(e) => setInfo((p) => ({ ...p, address: e.target.value }))}
                  placeholder={dn.addressPlaceholder}
                  className={fieldClass}
                  autoComplete="street-address"
                />
              </label>

              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-2">{dn.zip}</span>
                  <input
                    value={info.zip}
                    onChange={(e) => setInfo((p) => ({ ...p, zip: e.target.value }))}
                    className={fieldClass}
                    autoComplete="postal-code"
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1.5 block font-medium text-ink-2">{dn.city}</span>
                  <input
                    value={info.city}
                    onChange={(e) => setInfo((p) => ({ ...p, city: e.target.value }))}
                    className={fieldClass}
                    autoComplete="address-level2"
                  />
                </label>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-2">{dn.state}</span>
                  <input
                    value={info.state}
                    onChange={(e) => setInfo((p) => ({ ...p, state: e.target.value }))}
                    className={fieldClass}
                    autoComplete="address-level1"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium text-ink-2">{dn.country}</span>
                  <select
                    value={info.country}
                    onChange={(e) => setInfo((p) => ({ ...p, country: e.target.value }))}
                    className={fieldClass}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {countryName(c)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm text-ink-2">
                <input
                  type="checkbox"
                  checked={info.hideName}
                  onChange={(e) => setInfo((p) => ({ ...p, hideName: e.target.checked }))}
                  className="h-4 w-4 rounded border-line-strong text-[var(--accent)] focus:ring-[var(--accent)]"
                />
                {dn.hideName}
              </label>

              <label className="mt-2.5 flex cursor-pointer items-center gap-2.5 text-sm text-ink-2">
                <input
                  type="checkbox"
                  checked={info.asOrganization}
                  onChange={(e) => setInfo((p) => ({ ...p, asOrganization: e.target.checked }))}
                  className="h-4 w-4 rounded border-line-strong text-[var(--accent)] focus:ring-[var(--accent)]"
                />
                {dn.asOrganization}
              </label>

              {info.asOrganization && (
                <input
                  value={info.organizationName}
                  onChange={(e) => setInfo((p) => ({ ...p, organizationName: e.target.value }))}
                  placeholder={dn.organizationName}
                  className={cn(fieldClass, 'mt-2')}
                />
              )}

              {error && (
                <p className="mt-4 rounded-xl bg-danger-surface px-3 py-2 text-sm text-danger" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-6 w-full rounded-full bg-[var(--accent)] px-5 py-3.5 text-base font-bold text-brand-contrast transition hover:bg-[var(--accent)]/90"
              >
                {dn.continueToPayment}
              </button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-brand">
                <ShieldCheck className="h-3.5 w-3.5" /> {dn.securedByStripe}
              </p>
            </form>
          ) : (
            <div className="px-5 py-6 sm:px-7">
              <h2 className="text-base font-bold text-ink">{dn.payment}</h2>
              <p className="mt-2 text-sm text-ink-3">
                {dn.payWith}
              </p>

              <div className="mt-5 rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink-2">
                <p>
                  <span className="font-semibold">{dn.donor}</span> {info.firstName} {info.lastName}
                </p>
                <p className="mt-1">
                  <span className="font-semibold">{dn.email}:</span> {info.email}
                </p>
                <p className="mt-1">
                  <span className="font-semibold">{dn.country}:</span> {countryName(info.country)}
                </p>
                <p className="mt-1">
                  <span className="font-semibold">{dn.amount}</span> {summary}
                </p>
              </div>

              {error && (
                <p className="mt-4 rounded-xl bg-danger-surface px-3 py-2 text-sm text-danger" role="alert">
                  {error}
                </p>
              )}

              {!demoMode && publishableKey ? (
                <StripeDonatePayment
                  draft={draft}
                  info={info}
                  publishableKey={publishableKey}
                  onError={setPaymentError}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => void completeDemoPayment()}
                  disabled={loading}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3.5 text-base font-bold text-brand-contrast transition hover:bg-[var(--accent)]/90 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> {dn.completing}
                    </>
                  ) : (
                    dn.completeDemo
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
                disabled={loading}
                className="mt-3 w-full rounded-full border border-line px-5 py-3 text-sm font-semibold text-ink-2 hover:border-line-strong"
              >
                {dn.backToInfo}
              </button>
            </div>
          )}
        </div>

        <p className="mt-5 px-2 text-center text-xs leading-relaxed text-ink-muted">
          {dn.gatewayNote}
        </p>
      </main>
    </div>
  );
}
