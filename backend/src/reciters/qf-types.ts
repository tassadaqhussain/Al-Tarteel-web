/** Response shapes documented at https://api-docs.quran.foundation (Content API v4). */
export interface QfNamed { name: string; language_name?: string; description?: string | null }

export interface QfChapterReciter {
  id: number;
  /** Person-level id; different id space from `id`. */
  reciter_id?: number | null;
  name: string;
  beta?: boolean;
  style?: QfNamed | null;
  qirat?: QfNamed | null;
  translated_name?: QfNamed | null;
}

export interface QfRecitation {
  id: number;
  reciter_name: string;
  style?: string | null;
  translated_name?: QfNamed | null;
}

export interface QfChapterAudioFile {
  id?: number;
  chapter_id: number;
  file_size?: number | null;
  format?: string | null;
  audio_url: string;
  duration?: number | null;
  total_files?: number | null;
}

export interface QfAyahAudioFile {
  verse_key: string;
  url: string;
  segments?: unknown;
}

export interface QfPagination { current_page?: number; next_page?: number | null; total_pages?: number; per_page?: number; total_records?: number }
