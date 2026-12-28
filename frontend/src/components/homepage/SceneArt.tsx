import { useId } from 'react';

/** Original illustrations (no photographs) used as surah thumbnails and reciter avatars. */
export type Scene = 'kaaba' | 'dome' | 'palm' | 'mosque';

export function SceneArt({ scene, className }: { scene: Scene; className?: string }) {
  const id = useId().replace(/:/g, '');
  const [top, bottom] = scene === 'palm' ? ['#e9a866', '#fbe3b8'] : scene === 'dome' ? ['#9cc3dc', '#eaf3f4'] : ['#b9d3e3', '#f8ecd6'];
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 80 112" preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="80" height="112" fill={`url(#${id})`} />
      {scene === 'kaaba' && (
        <g>
          <path d="M0 74h80v38H0Z" fill="#e8dcc0" />
          <path d="M16 52l26-6 22 6v34l-22 6-26-6Z" fill="#1c1a17" />
          <path d="M42 46l22 6v34l-22 6Z" fill="#2d2a25" />
          <path d="M16 62l26-5 22 5v5l-22-5-26 5Z" fill="#d4a94f" />
          <path d="M48 74l8 1v14l-8 2Z" fill="#b88d3a" />
          <path d="M0 94c20-6 60-6 80 0v18H0Z" fill="#d9c9a4" />
        </g>
      )}
      {scene === 'dome' && (
        <g>
          <path d="M60 24h5v64h-5Z" fill="#eadfc6" />
          <path d="M58 40h9v4h-9ZM59 24l3.5-9 3.5 9Z" fill="#b89a5b" />
          <path d="M14 70c0-18 12-20 20-30 8 10 20 12 20 30Z" fill="#2f7d55" />
          <path d="M34 40v-9M31 34h6" stroke="#b89a5b" strokeWidth="2" />
          <path d="M10 70h48v42H10Z" fill="#f1e6cd" />
          <path d="M16 96V84c0-5 4-7 6-9 2 2 6 4 6 9v12Zm16 0V84c0-5 4-7 6-9 2 2 6 4 6 9v12Z" fill="#c8b07a" />
        </g>
      )}
      {scene === 'palm' && (
        <g>
          <circle cx="40" cy="70" r="14" fill="#fff0c9" />
          <path d="M0 86c18-9 44-9 80-2v28H0Z" fill="#a9652f" />
          <path d="M39 90c2-18 1-32-3-44h4c5 12 5 26 3 44Z" fill="#4a2f1b" />
          <path d="M38 46c-8-8-18-6-24 2 9-4 16-3 24 0Zm0 0c-4-11-13-15-22-12 9 2 16 6 22 12Zm0 0c2-12 10-17 20-15-9 3-15 8-20 15Zm0 0c10-6 20-3 25 6-9-5-16-6-25-6Z" fill="#2f4a2a" />
          <path d="M0 100c26-8 54-6 80 2v10H0Z" fill="#7d4420" />
        </g>
      )}
      {scene === 'mosque' && (
        <g>
          <path d="M8 34h6v60H8Zm58 0h6v60h-6Z" fill="#efe3c8" />
          <path d="M8 34l3-10 3 10Zm58 0 3-10 3 10Z" fill="#b89a5b" />
          <path d="M22 66c0-15 10-17 18-28 8 11 18 13 18 28Z" fill="#c9a45f" />
          <path d="M16 66h48v46H16Z" fill="#f4ead3" />
          <path d="M31 112V88c0-7 6-10 9-13 3 3 9 6 9 13v24Z" fill="#14655f" />
          <path d="M0 100h80v12H0Z" fill="#d8c7a0" />
        </g>
      )}
    </svg>
  );
}
