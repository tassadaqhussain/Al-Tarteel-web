import { NextResponse } from 'next/server';

/**
 * Server-side proxy for gold and silver prices per gram, by currency.
 * Providers (free, no key), tried in order:
 *  1. AlyawmGold (alyawmgold.com): markets it lists (Gulf states, EGP, TRY, EUR, USD ...).
 *  2. XAUS (xaus.com): any other ISO 4217 currency. Gold per gram comes from `unit=gram`; its
 *     silver is quoted only in USD per troy ounce, so silver per gram is converted with the
 *     provider's own `fx_rate` (silver_usd_oz / 31.1034768 x fx_rate).
 * - Carries no user data: the only input is a currency code. Nothing is logged.
 * - Cached 60 s server side (both providers ask for at least 30-60 s) and honours Retry-After.
 * - Prices are indicative spot references, not dealer quotes.
 */
const ALYAWM = 'https://alyawmgold.com/api/v1';
const XAUS = 'https://xaus.com/api/v1/spot';
const TTL_MS = 60_000;
const MARKETS_TTL_MS = 30 * 60_000;
const GRAMS_PER_TROY_OZ = 31.1034768;

type Quote = {
  currency: string;
  goldPerGram: number | null;
  silverPerGram: number | null;
  quotedAt: string | null;
  stale: boolean;
  silverDerived: boolean;
  source: { name: string; url: string };
};
const cache = new Map<string, { at: number; value: Quote }>();
let markets: { at: number; map: Map<string, string> } | null = null; // currency -> AlyawmGold market code
let blockedUntil = 0;

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);

async function getJson(url: string): Promise<{ status: number; json: unknown }> {
  if (Date.now() < blockedUntil) throw new Error('rate-limited');
  const res = await fetch(url, { signal: AbortSignal.timeout(6000), cache: 'no-store' });
  if (res.status === 429) {
    blockedUntil = Date.now() + (Number(res.headers.get('retry-after')) || 60) * 1000;
    throw new Error('rate-limited');
  }
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

async function alyawmMarket(currency: string): Promise<string | null> {
  if (!markets || Date.now() - markets.at > MARKETS_TTL_MS) {
    const { status, json } = await getJson(`${ALYAWM}/markets`);
    if (status !== 200) throw new Error('markets');
    const map = new Map<string, string>();
    for (const m of ((json as { markets?: { code: string; currency: string }[] })?.markets ?? [])) {
      if (!map.has(m.currency)) map.set(m.currency, m.code);
    }
    markets = { at: Date.now(), map };
  }
  return markets.map.get(currency) ?? null;
}

async function fromAlyawm(code: string, currency: string): Promise<Quote | null> {
  const { status, json } = await getJson(`${ALYAWM}/spot/latest?country=${code}`);
  if (status !== 200) return null;
  const j = json as {
    country?: { isExchangeRateStale?: boolean };
    metals?: {
      gold?: { units?: { gram?: number }; quoteRecordedAtUtc?: string; isQuoteStale?: boolean } | null;
      silver?: { units?: { gram?: number }; quoteRecordedAtUtc?: string; isQuoteStale?: boolean } | null;
    };
  };
  const gold = num(j.metals?.gold?.units?.gram);
  const silver = num(j.metals?.silver?.units?.gram);
  if (gold == null && silver == null) return null;
  return {
    currency,
    goldPerGram: gold,
    silverPerGram: silver,
    quotedAt: j.metals?.gold?.quoteRecordedAtUtc ?? j.metals?.silver?.quoteRecordedAtUtc ?? null,
    stale: Boolean(j.metals?.gold?.isQuoteStale || j.metals?.silver?.isQuoteStale || j.country?.isExchangeRateStale),
    silverDerived: false,
    source: { name: 'AlyawmGold', url: 'https://alyawmgold.com/' },
  };
}

async function fromXaus(currency: string): Promise<Quote | 'unsupported' | null> {
  const { status, json } = await getJson(`${XAUS}?currency=${currency}&unit=gram&compact=1`);
  if (status === 400) return 'unsupported';
  if (status !== 200) return null;
  const j = json as {
    xau?: { price?: number; currency?: string; unit?: string };
    silver_usd_oz?: number;
    fx_rate?: number;
    fx_stale?: boolean;
    stale?: boolean;
    price_as_of?: string;
  };
  if (j.xau?.currency !== currency || j.xau?.unit !== 'gram') return null;
  const gold = num(j.xau?.price);
  const silverUsd = num(j.silver_usd_oz);
  const fx = num(j.fx_rate);
  const silver = silverUsd != null && fx != null ? (silverUsd / GRAMS_PER_TROY_OZ) * fx : null;
  if (gold == null && silver == null) return null;
  return {
    currency,
    goldPerGram: gold,
    silverPerGram: silver,
    quotedAt: j.price_as_of ?? null,
    stale: Boolean(j.stale || j.fx_stale),
    silverDerived: currency !== 'USD',
    source: { name: 'XAUS', url: 'https://xaus.com/' },
  };
}

export async function GET(req: Request) {
  const currency = new URL(req.url).searchParams.get('currency');
  const headers = { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' };
  if (!currency || !/^[A-Z]{3}$/.test(currency)) return NextResponse.json({ error: 'bad-currency' }, { status: 400 });
  const hit = cache.get(currency);
  if (hit && Date.now() - hit.at < TTL_MS) return NextResponse.json(hit.value, { headers });
  try {
    let quote: Quote | 'unsupported' | null = null;
    try {
      const code = await alyawmMarket(currency);
      if (code) quote = await fromAlyawm(code, currency);
    } catch {
      quote = null; // fall through to the second provider
    }
    if (!quote) quote = await fromXaus(currency);
    if (quote === 'unsupported') return NextResponse.json({ error: 'unsupported' }, { status: 404 });
    if (!quote) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
    cache.set(currency, { at: Date.now(), value: quote });
    return NextResponse.json(quote, { headers });
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}
