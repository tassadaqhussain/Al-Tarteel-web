'use client';
import { localizeHref } from '@/lib/i18n/localize-href';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import { useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { loginHref, sanitizeReturnUrl } from '@/lib/auth-redirect';

/**
 * Client-side route guard for personalized pages.
 * Public Quran SEO routes must NOT use this.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const bk = useUi().bookmarks;
  const locale = useAppLocale();
  const status = useAuthStore((s) => s.status);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (status === 'loading') return;
    if (!isAuthenticated) {
      const qs = searchParams?.toString();
      const returnUrl = qs ? `${pathname}?${qs}` : pathname;
      router.replace(localizeHref(locale, loginHref(sanitizeReturnUrl(returnUrl))));
    }
  }, [status, isAuthenticated, pathname, router, searchParams, locale]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-[var(--muted)]">
        {bk.checkingSession}
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-[var(--muted)]">
        {bk.redirecting}
      </div>
    );
  }

  return <>{children}</>;
}
