import type { ReactNode } from 'react';
import { PageHeading } from '@/components/page/PageHeading';

export function LearningHero({ label, title, intro, children }: { label: string; title: string; intro: string; children?: ReactNode }) {
  return (
    <div className="ql-shell pt-3">
      <PageHeading titleId="learning-title" eyebrow={label} title={title} intro={intro}>
        {children}
      </PageHeading>
    </div>
  );
}
