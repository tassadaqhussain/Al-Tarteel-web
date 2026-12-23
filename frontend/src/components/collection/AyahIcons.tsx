/**
 * Verse rows repeat hundreds of times on long collections, so their artwork is
 * defined once in a sprite and referenced with <use>. Paths match the lucide
 * icons and SurahNumberBadge they replace.
 */
const LINE = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const BOOKMARK = 'M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z';

export type AyahIconName = 'play' | 'pause' | 'bookmark' | 'bookmarked' | 'more' | 'check';

export function AyahIconSprite() {
  return (
    <svg aria-hidden focusable="false" width="0" height="0" className="absolute">
      <symbol id="qc-i-play" {...LINE}>
        <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
      </symbol>
      <symbol id="qc-i-pause" {...LINE}>
        <rect x="14" y="3" width="5" height="18" rx="1" />
        <rect x="5" y="3" width="5" height="18" rx="1" />
      </symbol>
      <symbol id="qc-i-bookmark" {...LINE}>
        <path d={BOOKMARK} />
      </symbol>
      <symbol id="qc-i-bookmarked" {...LINE}>
        <path d={BOOKMARK} />
        <path d="m9 10 2 2 4-4" />
      </symbol>
      <symbol id="qc-i-more" {...LINE}>
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="12" r="1" />
      </symbol>
      <symbol id="qc-i-check" {...LINE}>
        <path d="M20 6 9 17l-5-5" />
      </symbol>
      <symbol id="qc-i-badge" viewBox="0 0 40 40">
        <path
          d="M20 1.5l5.4 5.1 7.5-.1-.1 7.5 5.7 6-5.7 6 .1 7.5-7.5-.1-5.4 5.1-5.4-5.1-7.5.1.1-7.5-5.7-6 5.7-6-.1-7.5 7.5.1z"
          fill="rgb(var(--qr-badge,var(--c-surface-2)))"
          stroke="rgb(var(--qr-gold,var(--c-gold)))"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="20" r="11.5" fill="none" stroke="rgb(var(--qr-gold,var(--c-gold)))" strokeWidth="0.6" opacity="0.6" />
      </symbol>
    </svg>
  );
}

export function AyahIcon({ name }: { name: AyahIconName }) {
  return (
    <svg aria-hidden className="qc-ayah-icon">
      <use href={`#qc-i-${name}`} />
    </svg>
  );
}

export function AyahNumberBadge({ number }: { number: number }) {
  return (
    <span className="qc-ayah-badge">
      <svg aria-hidden focusable="false">
        <use href="#qc-i-badge" />
      </svg>
      <bdi dir="ltr">{number}</bdi>
    </span>
  );
}
