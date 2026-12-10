import { Suspense } from 'react';
import { EmailStudioLayout } from '@/components/admin/email-studio/EmailStudioLayout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <EmailStudioLayout>
      <Suspense>{children}</Suspense>
    </EmailStudioLayout>
  );
}
