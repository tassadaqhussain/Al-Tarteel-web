import type { Metadata } from 'next';
import { absoluteUrl } from '@/lib/seo';

// One canonical for every `?returnUrl=` variant. Robots stays `noindex, follow` from the (auth) layout.
export const metadata: Metadata = {
  alternates: { canonical: absoluteUrl('/register') },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
