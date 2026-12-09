import {
  Globe,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageSquare,
  Mic2,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

export type AdminNavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean; keywords?: string };
export type AdminNavGroup = { id: string; label: string; items: AdminNavItem[] };

/**
 * Only routes that exist and work are listed. Authorization is enforced by
 * the backend (JwtAuthGuard + AdminGuard); this list is navigation only.
 * Add a module here once its page is implemented.
 */
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true, keywords: 'overview analytics stats' },
    ],
  },
  {
    id: 'content',
    label: 'Quran & Content',
    items: [
      { href: '/admin/reciters', label: 'Reciters & Audio', icon: Mic2, keywords: 'sync quran foundation recitation' },
    ],
  },
  {
    id: 'growth',
    label: 'Community & Growth',
    items: [
      { href: '/admin/campaigns', label: 'Campaigns', icon: Megaphone, keywords: 'marketing publish' },
      { href: '/admin/email', label: 'Users & Email', icon: Mail, keywords: 'users accounts templates smtp send' },
      { href: '/admin/feedback', label: 'Feedback', icon: MessageSquare, keywords: 'reports bugs ideas' },
      { href: '/admin/messages', label: 'Daily Motivation', icon: Sparkles, keywords: 'messages motivational' },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [{ href: '/admin/site-settings', label: 'Site Settings', icon: Globe, keywords: 'analytics settings website' }],
  },
];

export const ADMIN_NAV_FLAT: AdminNavItem[] = ADMIN_NAV.flatMap((g) => g.items);

export function isNavActive(item: AdminNavItem, pathname: string) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

