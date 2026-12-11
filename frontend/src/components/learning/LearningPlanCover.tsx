import Image from 'next/image';
import type { LearningPlan } from '@/lib/learning-plans';
import { planCover, type CoverRecipe, type CoverTone, type PlanCoverMeta } from '@/lib/learning/catalog';
import { cn } from '@/lib/utils';

/**
 * Colours are fixed, not themed: a cover is artwork, so it keeps its warm light
 * in both colour schemes. Flat fills only; no gradients, photos or lettering.
 */
const IVORY = '#FFFDFA';
const GOLD = '#B58B3E';
const LIGHT_GOLD = '#E8C46A';
const EMERALD = '#075747';
const DEEP = '#06483D';

const TONES: Record<CoverTone, { sky: string; far: string; near: string; wall: string }> = {
  day: { sky: '#F3EBDD', far: '#E5F0EC', near: EMERALD, wall: '#0B6A58' },
  dawn: { sky: '#F3E4C2', far: '#E6D1A0', near: DEEP, wall: '#0B5C4E' },
  night: { sky: DEEP, far: '#0B5C4E', near: '#043A31', wall: '#032E27' },
  mist: { sky: '#E5F0EC', far: '#CFE3DC', near: EMERALD, wall: '#0B6A58' },
};

const STARS: [number, number, number][] = [
  [52, 30, 1], [96, 58, 0.7], [140, 22, 0.8], [330, 28, 1], [360, 64, 0.7],
  [268, 18, 0.8], [30, 78, 0.6], [376, 96, 0.6], [236, 40, 0.6], [170, 46, 0.6],
];
const STAR = 'M0-5L1.4-1.4L5 0L1.4 1.4L0 5L-1.4 1.4L-5 0L-1.4-1.4Z';

function Sky({ recipe, x, y }: { recipe: CoverRecipe; x: number; y: number }) {
  const t = TONES[recipe.tone];
  switch (recipe.sky) {
    case 'sun':
      return (
        <g>
          <circle cx={x} cy={y} r={26} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.5} />
          <circle cx={x} cy={y} r={17} fill={LIGHT_GOLD} />
        </g>
      );
    case 'sunrise':
      return (
        <g>
          <g stroke={GOLD} strokeWidth={1.2} opacity={0.55}>
            {[-70, -48, -26, 0, 26, 48, 70].map((dx) => (
              <line key={dx} x1={x + dx * 0.55} y1={112 - 8} x2={x + dx * 1.15} y2={112 - 40} />
            ))}
          </g>
          <path d={`M${x - 24} 114a24 24 0 0 1 48 0Z`} fill={LIGHT_GOLD} />
        </g>
      );
    case 'moon':
      return (
        <g>
          <circle cx={x} cy={y} r={17} fill={LIGHT_GOLD} />
          <circle cx={x + 8} cy={y - 5} r={15} fill={t.sky} />
          {STARS.slice(0, 5).map(([sx, sy, s]) => (
            <path key={`${sx}-${sy}`} d={STAR} transform={`translate(${sx} ${sy}) scale(${s})`} fill={LIGHT_GOLD} />
          ))}
        </g>
      );
    case 'stars':
      return (
        <g>
          {STARS.map(([sx, sy, s]) => (
            <path key={`${sx}-${sy}`} d={STAR} transform={`translate(${sx} ${sy}) scale(${s})`} fill={LIGHT_GOLD} />
          ))}
        </g>
      );
    case 'clouds':
      return (
        <g>
          <path d={`M${x - 70} 112L${x - 20} 56H${x + 20}L${x + 70} 112Z`} fill={LIGHT_GOLD} opacity={0.4} />
          <g fill={IVORY}>
            <ellipse cx={x - 28} cy={50} rx={34} ry={14} />
            <ellipse cx={x + 10} cy={42} rx={30} ry={16} />
            <ellipse cx={x + 36} cy={52} rx={30} ry={12} />
          </g>
        </g>
      );
    default:
      return null;
  }
}

function Ground({ recipe }: { recipe: CoverRecipe }) {
  const t = TONES[recipe.tone];
  switch (recipe.ground) {
    case 'floor':
      return (
        <g>
          <rect x={0} y={118} width={400} height={32} fill={t.near} />
          <g stroke={LIGHT_GOLD} strokeWidth={0.8} opacity={0.45}>
            <line x1={0} y1={130} x2={400} y2={130} />
            <line x1={0} y1={142} x2={400} y2={142} />
            {[60, 140, 200, 260, 340].map((x) => (
              <line key={x} x1={200 + (x - 200) * 0.5} y1={118} x2={200 + (x - 200) * 1.7} y2={150} />
            ))}
          </g>
        </g>
      );
    case 'dunes':
      return (
        <g>
          <path d="M0 114Q90 88 190 110T400 100V150H0Z" fill={t.far} />
          <path d="M0 130Q120 102 240 126T400 120V150H0Z" fill={t.near} />
        </g>
      );
    case 'water':
      return (
        <g>
          <rect x={0} y={112} width={400} height={38} fill={t.far} />
          <g stroke={recipe.tone === 'night' ? LIGHT_GOLD : GOLD} strokeWidth={1} fill="none" opacity={0.55}>
            <path d="M20 124q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0" />
            <path d="M0 136q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" />
          </g>
          <rect x={0} y={146} width={400} height={4} fill={t.near} />
        </g>
      );
    case 'garden':
      return (
        <g>
          <rect x={0} y={118} width={400} height={32} fill={t.far} />
          <path d="M150 150L180 118H220L250 150Z" fill={TONES.mist.sky} opacity={0.9} />
          <path d="M165 140q18-5 35 0t35 0" stroke={GOLD} strokeWidth={1} fill="none" opacity={0.6} />
          {[48, 92, 308, 352].map((x, i) => (
            <g key={x}>
              <rect x={x - 2} y={112} width={4} height={14} fill={DEEP} />
              <path d={`M${x} ${i % 2 ? 58 : 50}C${x + 22} 84 ${x + 18} 110 ${x} 114C${x - 18} 110 ${x - 22} 84 ${x} ${i % 2 ? 58 : 50}Z`} fill={t.near} />
            </g>
          ))}
        </g>
      );
    case 'rocks':
      return (
        <g>
          <path d="M0 150V66Q40 30 112 38Q160 18 232 38Q300 22 344 54Q384 44 400 74V150Z" fill={t.near} />
          <path d="M0 150V96Q60 70 120 84Q170 60 230 80Q300 64 400 100V150Z" fill={t.far} opacity={0.22} />
          <path d="M168 150V108Q168 70 200 70Q232 70 232 108V150Z" fill={LIGHT_GOLD} opacity={0.9} />
          <path d="M180 150V112Q180 84 200 84Q220 84 220 112V150Z" fill={t.sky} opacity={0.9} />
          <path d="M0 150V138Q100 126 200 140T400 134V150Z" fill={DEEP} />
        </g>
      );
    default:
      return null;
  }
}

function ArchWall({ recipe }: { recipe: CoverRecipe }) {
  const t = TONES[recipe.tone];
  const arch = 'M122 150V72Q122 40 200 10Q278 40 278 72V150Z';
  return (
    <g>
      <path d={`M0 0H400V150H0Z${arch}`} fillRule="evenodd" fill={t.wall} />
      <path d={arch} fill="none" stroke={GOLD} strokeWidth={2} />
      <path d="M132 150V74Q132 46 200 20Q268 46 268 74V150" fill="none" stroke={LIGHT_GOLD} strokeWidth={0.8} opacity={0.6} />
    </g>
  );
}

function ObjectArt({ recipe, dy }: { recipe: CoverRecipe; dy: number }) {
  const t = TONES[recipe.tone];
  const line = { stroke: GOLD, strokeWidth: 1.4, strokeLinejoin: 'round' as const };
  const art = (() => {
    switch (recipe.object) {
      case 'quran':
        return (
          <g>
            <path d="M176 136L200 112L224 136" fill="none" stroke={t.near === DEEP ? GOLD : DEEP} strokeWidth={3} strokeLinecap="round" />
            <path d="M200 90L156 82V108L200 116Z" fill={IVORY} {...line} />
            <path d="M200 90L244 82V108L200 116Z" fill={IVORY} {...line} />
            <g stroke={GOLD} strokeWidth={0.8} opacity={0.6}>
              <path d="M164 90L194 96M164 97L194 103" />
              <path d="M236 90L206 96M236 97L206 103" />
            </g>
          </g>
        );
      case 'bookmarks':
        return (
          <g>
            <rect x={164} y={92} width={72} height={26} rx={2} fill={recipe.tone === 'night' ? '#0F7A66' : EMERALD} {...line} />
            <rect x={164} y={92} width={8} height={26} fill={GOLD} />
            <path d="M190 118V132L194 128L198 132V118Z" fill={LIGHT_GOLD} />
            <path d="M204 118V136L208 132L212 136V118Z" fill={GOLD} />
            <path d="M218 118V130L222 126L226 130V118Z" fill="#008B8B" />
          </g>
        );
      case 'hourglass':
        return (
          <g>
            <path d="M180 66H220L206 92L220 118H180L194 92Z" fill={IVORY} {...line} />
            <path d="M186 114H214L200 98Z" fill={LIGHT_GOLD} />
            <path d="M194 72H206L200 82Z" fill={LIGHT_GOLD} />
            <path d="M176 66H224M176 118H224" stroke={DEEP} strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      case 'lantern':
        return (
          <g>
            <path d="M192 62Q200 50 208 62" fill="none" {...line} />
            <path d="M190 66H210L214 72H186Z" fill={GOLD} />
            <path d="M188 72H212L218 108H182Z" fill={LIGHT_GOLD} {...line} />
            <path d="M200 72V108M188 90H212" stroke={GOLD} strokeWidth={0.9} opacity={0.7} />
            <path d="M184 108H216L220 114H180Z" fill={GOLD} />
          </g>
        );
      case 'geometry':
        return (
          <g fill={recipe.tone === 'night' ? 'none' : IVORY} {...line}>
            <rect x={174} y={49} width={52} height={52} transform="rotate(0 200 75)" />
            <rect x={174} y={49} width={52} height={52} transform="rotate(45 200 75)" />
            <circle cx={200} cy={75} r={14} fill={LIGHT_GOLD} stroke={GOLD} />
          </g>
        );
      case 'unity':
        return (
          <g fill="none" {...line}>
            <circle cx={200} cy={78} r={30} />
            <circle cx={200} cy={78} r={22} opacity={0.5} />
            <circle cx={200} cy={78} r={6} fill={LIGHT_GOLD} stroke="none" />
          </g>
        );
      case 'shelter':
        return (
          <g fill="none" {...line}>
            <path d="M156 118V80Q156 42 200 26Q244 42 244 80V118" fill={recipe.tone === 'night' ? '#0B5C4E' : IVORY} />
            <path d="M170 118V82Q170 54 200 42Q230 54 230 82V118" opacity={0.8} />
            <path d="M184 118V84Q184 66 200 58Q216 66 216 84V118" fill={LIGHT_GOLD} opacity={0.9} />
          </g>
        );
      case 'home':
        return (
          <g {...line}>
            <rect x={150} y={78} width={100} height={40} fill={IVORY} />
            <path d="M144 78H256" strokeWidth={3} />
            <path d="M186 118V100Q186 88 200 82Q214 88 214 100V118Z" fill={LIGHT_GOLD} />
            <rect x={160} y={90} width={14} height={14} fill={LIGHT_GOLD} opacity={0.8} />
            <rect x={226} y={90} width={14} height={14} fill={LIGHT_GOLD} opacity={0.8} />
          </g>
        );
      default:
        return null;
    }
  })();
  return art ? <g transform={`translate(0 ${dy})`}>{art}</g> : null;
}

/** The ornamental scene itself. Exported so tests and tooling can render it. */
export function CoverScene({ recipe, className }: { recipe: CoverRecipe; className?: string }) {
  const t = TONES[recipe.tone];
  const hasObject = recipe.object !== 'none';
  const skyX = recipe.arch ? 200 : hasObject ? 310 : 200;
  const skyY = recipe.arch ? 56 : hasObject ? 46 : 52;
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 400 150"
      preserveAspectRatio="xMidYMid slice"
      className={cn('block h-full w-full', className)}
    >
      <rect width={400} height={150} fill={t.sky} />
      <Sky recipe={recipe} x={skyX} y={skyY} />
      <Ground recipe={recipe} />
      {recipe.arch && <ArchWall recipe={recipe} />}
      <ObjectArt recipe={recipe} dy={recipe.arch ? 8 : 0} />
      <rect x={0.5} y={0.5} width={399} height={149} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.35} />
    </svg>
  );
}

/**
 * The one cover used by every Learning Plans surface. It shows approved art when
 * a plan supplies a `coverUrl`; until then it shows the ornamental scene chosen
 * for that plan. Always decorative: the plan title beside it is the label.
 */
export function LearningPlanCover({
  plan,
  className,
  priority = false,
  sizes = '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw',
}: {
  plan: LearningPlan;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const meta: PlanCoverMeta = planCover(plan);
  return (
    <div
      className={cn('ql-cover relative overflow-hidden bg-[rgb(var(--qc-soft-gold))]', className)}
      data-art={meta.artCategory}
    >
      {meta.coverUrl ? (
        <Image
          src={meta.coverUrl}
          alt={meta.alt}
          fill
          priority={priority}
          sizes={sizes}
          style={{ objectPosition: meta.focal }}
          className="object-cover"
        />
      ) : (
        <CoverScene recipe={meta.recipe} />
      )}
    </div>
  );
}
