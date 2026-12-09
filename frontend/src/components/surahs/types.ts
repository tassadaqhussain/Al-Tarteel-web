export type SurahLite = {
  number: number;
  nameSimple: string;
  nameArabic: string;
  revelationPlace: string;
  revelationOrder: number | null;
  numberOfAyahs: number;
};

export type CollectionLite = {
  id: 'popular' | 'friday' | 'night' | 'short';
  title: string;
  description: string;
  numbers: number[];
};
