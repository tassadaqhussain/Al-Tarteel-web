import type { FontSize } from '@/stores/settingsStore';

/** Arabic: ~30–36px desktop / 26–32px mobile by default, user-adjustable. */
export const ARABIC_SIZE: Record<FontSize, string> = {
  sm: 'text-[26px] leading-[2.2] sm:text-[30px]',
  md: 'text-[28px] leading-[2.2] sm:text-[34px]',
  lg: 'text-[32px] leading-[2.15] sm:text-[40px]',
  xl: 'text-[36px] leading-[2.1] sm:text-[46px]',
};

/** Translation: 15–17px by default. */
export const TRANSLATION_SIZE: Record<FontSize, string> = {
  sm: 'text-[15px] leading-7',
  md: 'text-base leading-7 sm:text-[17px]',
  lg: 'text-lg leading-8',
  xl: 'text-xl leading-9',
};

export const SIZE_ORDER: FontSize[] = ['sm', 'md', 'lg', 'xl'];
