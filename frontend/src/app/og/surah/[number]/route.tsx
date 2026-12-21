import { ImageResponse } from 'next/og';
import { SURAH_MEANINGS, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';

export const runtime = 'nodejs';
export const revalidate = 86400;

/**
 * Per-surah social preview card (Latin text only, so no font files are needed and
 * no Quranic Arabic is rendered or altered). Used as og:image on surah pages.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ number: string }> }) {
  const n = Number((await params).number);
  if (!Number.isInteger(n) || n < 1 || n > 114) {
    return new Response('Not found', { status: 404 });
  }
  const name = SURAH_SIMPLE_NAMES[n] || `Surah ${n}`;
  const rawMeaning = SURAH_MEANINGS[n] || '';
  const meaning = rawMeaning.toLowerCase() === name.toLowerCase() ? '' : rawMeaning;

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(145deg, #0b3d2e 0%, #145c43 45%, #1a6b4f 100%)',
          padding: '64px 72px',
          color: '#f7f7f7',
          fontFamily: 'Georgia, "Times New Roman", serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 28,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            opacity: 0.85,
            fontFamily: 'system-ui, sans-serif',
            fontWeight: 600,
          }}
        >
          QuranPilot · Surah {n}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', fontSize: 92, lineHeight: 1.05, fontWeight: 700 }}>{name}</div>
          {meaning ? (
            <div style={{ display: 'flex', fontSize: 40, opacity: 0.9 }}>{meaning}</div>
          ) : null}
        </div>
        <div style={{ display: 'flex', fontSize: 30, opacity: 0.85, fontFamily: 'system-ui, sans-serif' }}>
          Read the full surah with translation and audio
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
