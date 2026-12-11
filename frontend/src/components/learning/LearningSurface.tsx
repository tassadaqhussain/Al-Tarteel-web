import type { ReactNode } from 'react';
import { journeyFontVars } from '@/components/journey/fonts';
import { cn } from '@/lib/utils';
import '@/components/collection/collection.css';
import './learning.css';

/** Page wrapper: the shared collection design tokens plus the module's typography rules. */
export function LearningSurface({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('qp-journey qp-collection qp-learning', journeyFontVars, className)}>{children}</div>;
}
