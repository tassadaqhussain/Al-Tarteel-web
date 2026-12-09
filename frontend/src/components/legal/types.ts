import type { ReactNode } from 'react';

export interface LegalSectionConfig {
  id: string;
  number: number;
  title: string;
  content: ReactNode;
}

export interface LegalHighlightItem {
  icon: 'local' | 'no-ads' | 'control';
  title: string;
  description: string;
}

export interface LegalBreadcrumb {
  name: string;
  path?: string;
}

export interface LegalDocumentConfig {
  eyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  documentTitle: string;
  documentLabel: string;
  lastUpdated: string;
  effectiveDate?: string;
  canonicalPath: string;
  breadcrumbs: LegalBreadcrumb[];
  highlights?: LegalHighlightItem[];
  sections: LegalSectionConfig[];
  englishOnlyNotice?: string;
  contactTitle?: string;
  contactDescription?: string;
}
