'use client';

import { useCallback, useEffect, useState } from 'react';

export interface LiveQuote {
  currency: string;
  goldPerGram: number | null;
  silverPerGram: number | null;
  quotedAt: string | null;
  stale: boolean;
  /** True when silver per gram was converted from a USD quote with the provider's exchange rate. */
  silverDerived: boolean;
  source: { name: string; url: string };
}

type QuoteState = { status: 'loading' | 'ok' | 'error' | 'unsupported'; quote: LiveQuote | null };

/** Latest gold/silver price per gram for a currency, via our own /api/tools/metal-prices (only the currency code is sent). */
export function useLiveQuote(currency: string) {
  const [state, setState] = useState<QuoteState>({ status: 'loading', quote: null });
  const load = useCallback(() => {
    let off = false;
    setState((s) => ({ ...s, status: 'loading' }));
    fetch(`/api/tools/metal-prices?currency=${encodeURIComponent(currency)}`)
      .then(async (r) => {
        if (r.status === 404 || r.status === 400) return { status: 'unsupported' as const, quote: null };
        if (!r.ok) throw new Error(String(r.status));
        return { status: 'ok' as const, quote: (await r.json()) as LiveQuote };
      })
      .then((next) => { if (!off) setState(next); })
      .catch(() => { if (!off) setState({ status: 'error', quote: null }); });
    return () => { off = true; };
  }, [currency]);
  useEffect(() => load(), [load]);
  return { ...state, refresh: load };
}

/** Best-guess currency from the browser language region (no location lookup). */
const REGION_CURRENCY: Record<string, string> = {
  AE: 'AED', SA: 'SAR', KW: 'KWD', QA: 'QAR', BH: 'BHD', OM: 'OMR', JO: 'JOD', SY: 'SYP', EG: 'EGP', TR: 'TRY',
  LB: 'LBP', IQ: 'IQD', YE: 'YER', PK: 'PKR', IN: 'INR', BD: 'BDT', AF: 'AFN', IR: 'IRR', MA: 'MAD', DZ: 'DZD',
  TN: 'TND', NG: 'NGN', ZA: 'ZAR', KE: 'KES', MY: 'MYR', ID: 'IDR', SG: 'SGD', CA: 'CAD', AU: 'AUD', GB: 'GBP',
  US: 'USD', RU: 'RUB', CN: 'CNY', JP: 'JPY', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', BE: 'EUR',
};
export function guessCurrency(): string | null {
  try {
    const region = new Intl.Locale(navigator.language).maximize().region;
    return (region && REGION_CURRENCY[region]) || null;
  } catch {
    return null;
  }
}
