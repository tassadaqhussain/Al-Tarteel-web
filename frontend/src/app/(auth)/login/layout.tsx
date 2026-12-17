import type { Metadata } from 'next';
import { absoluteUrl } from '@/lib/seo';

// One canonical for every `?returnUrl=` variant. Robots stays `noindex, follow` from the (auth) layout.
export const metadata: Metadata = {
  alternates: { canonical: absoluteUrl('/login') },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
