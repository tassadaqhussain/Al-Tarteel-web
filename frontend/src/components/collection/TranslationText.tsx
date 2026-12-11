import type { ReactNode } from 'react';
import type { FontSize } from '@/stores/settingsStore';

const ARABIC_SCRIPT = /[֐-ࣿיִ-﷿ﹰ-﻿]/;

/**
 * A translation line in its own language and direction. The text is rendered
 * exactly as the source provides it. Urdu gets Nastaliq, other Arabic-script
 * languages Naskh; romanised translations stay left-to-right.
 */
export function TranslationText({
  text,
  language,
  size,
  className = '',
}: {
  text: string;
  language: string;
  size: FontSize;
  className?: string;
}): ReactNode {
  const rtl = ARABIC_SCRIPT.test(text);
  const urdu = rtl && language === 'ur';
  return (
    <p
      lang={rtl || language !== 'ur' ? language : 'ur-Latn'}
      dir={rtl ? 'rtl' : 'ltr'}
      data-size={size}
      className={`${urdu ? 'qc-urdu' : rtl ? 'qc-translation qc-naskh' : 'qc-translation'} text-ink ${className}`}
    >
      {text}
    </p>
  );
}
