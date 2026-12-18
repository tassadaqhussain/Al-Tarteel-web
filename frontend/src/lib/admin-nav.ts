import {
  BarChart3, BookOpen, GraduationCap, HandCoins, LayoutDashboard, LifeBuoy, Megaphone, Mic2, PanelsTopLeft,
  Plug, SearchCheck, Server, ShieldCheck, Smartphone, Users, Wrench, Activity,
  type LucideIcon,
} from 'lucide-react';

export type CountKey = 'total' | 'active' | 'new' | 'inactive' | 'suspended' | 'hifz';
export type AdminNavItem = {
  href: string;
  label: string;
  exact?: boolean;
  keywords?: string;
  /** Live number shown beside the label (from /admin/users/stats). */
  count?: CountKey;
  /** True when the route renders an honest "not available yet" page instead of a working module. */
  placeholder?: boolean;
  /** Backend resource key (`GET /admin/content/:resource`) for a module that shows live data. */
  resource?: string;
  /** Why a placeholder shows no data (shown instead of the generic text). */
  reason?: string;
};
export type AdminNavGroup = { id: string; label: string; icon: LucideIcon; items: AdminNavItem[]; defaultOpen?: boolean };

const slug = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** An entry whose module is not built (or whose data is not collected): it keeps its route and says so. */
const soon = (group: string, label: string, keywords?: string, reason?: string): AdminNavItem => ({ href: `/admin/${group}/${slug(label)}`, label, keywords, placeholder: true, reason });
/** A module served by `/admin/[section]/[page]` from the read-only content API. */
const live = (group: string, label: string, resource: string, keywords?: string): AdminNavItem => ({ href: `/admin/${group}/${slug(label)}`, label, keywords, resource });
const to = (href: string, label: string, extra: Partial<AdminNavItem> = {}): AdminNavItem => ({ href, label, ...extra });
const NO_PLAYBACK = 'The platform does not record audio plays or listening sessions, so there is nothing to report. No figures are shown rather than estimates.';
const NO_RETENTION = 'Only each user\'s last-active time is stored, not their activity history, so retention and cohorts cannot be calculated without estimating.';
const list = (group: string, labels: string[]) => labels.map((l) => soon(group, l));

/**
 * Authorization is enforced by the backend (JwtAuthGuard + AdminGuard / PermissionGuard); this list is
 * navigation only. Entries flagged `placeholder` are served by `/admin/[section]/[page]`.
 */
export const ADMIN_NAV: AdminNavGroup[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, defaultOpen: true, items: [to('/admin', 'Dashboard', { exact: true, keywords: 'overview analytics stats' })] },
  {
    id: 'users', label: 'User Management', icon: Users, defaultOpen: true,
    items: [
      to('/admin/users', 'All Users', { count: 'total', keywords: 'accounts members people' }),
      to('/admin/users?view=active', 'Active Users', { count: 'active', keywords: 'engaged' }),
      to('/admin/users?view=new', 'New Registrations', { count: 'new', keywords: 'signups recent' }),
      to('/admin/users?view=inactive', 'Inactive Users', { count: 'inactive' }),
      to('/admin/users?view=suspended', 'Suspended Users', { count: 'suspended', keywords: 'blocked banned' }),
      soon('users', 'Guest Visitors', 'anonymous'),
      to('/admin/users?view=admins', 'Admin Users', { keywords: 'staff administrators' }),
      to('/admin/users/roles', 'Roles & Permissions', { keywords: 'access rbac' }),
      to('/admin/users/activity', 'User Activity', { keywords: 'audit log admin actions' }),
      soon('users', 'Login History', 'sessions sign in'),
    ],
  },
  {
    id: 'quran', label: 'Quran Management', icon: BookOpen,
    items: [
      live('quran', 'Surahs', 'surahs', 'chapters'),
      live('quran', 'Ayahs', 'ayahs', 'verses'),
      live('quran', 'Juz & Pages', 'juz-and-pages', 'para mushaf'),
      live('quran', 'Translations', 'translations', 'translators'),
      live('quran', 'Tafsir', 'tafsir', 'commentary'),
      live('quran', 'Word-by-Word', 'word-by-word', 'meanings words'),
      live('quran', 'Transliteration', 'transliteration', 'roots word audio'),
      live('quran', 'Tajweed', 'tajweed', 'rules coloured text'),
      live('quran', 'Languages', 'languages'),
      soon('quran', 'Quran Collections', undefined, 'The platform has no collections feature, so there is no collection data to show.'),
      soon('quran', 'Featured Surahs', undefined, 'Featured surahs are fixed in the homepage code (not stored in the database), so there is nothing to manage or list here.'),
      live('quran', 'Content Sources', 'content-sources', 'knowledge provenance'),
      live('quran', 'Content Synchronization', 'content-synchronization', 'sync log reciter audio'),
    ],
  },
  {
    id: 'audio', label: 'Reciters & Audio', icon: Mic2,
    items: [
      to('/admin/reciters', 'All Reciters', { keywords: 'sync quran foundation recitation' }),
      live('audio', 'Recitation Styles', 'recitation-styles', 'murattal mujawwad'),
      live('audio', 'Surah Audio', 'surah-audio', 'chapter recordings'),
      live('audio', 'Ayah Audio', 'ayah-audio', 'verse recordings'),
      live('audio', 'Audio Availability', 'audio-availability', 'coverage'),
      soon('audio', 'Popular Reciters', undefined, NO_PLAYBACK),
      soon('audio', 'Listening Analytics', undefined, NO_PLAYBACK),
      soon('audio', 'Download Analytics', undefined, 'The platform does not record audio downloads, so there is nothing to report. No figures are shown rather than estimates.'),
      to('/admin/reciters', 'Audio Synchronization', { keywords: 'sync jobs' }),
      live('audio', 'Failed Sync Jobs', 'failed-sync-jobs', 'errors retry'),
    ],
  },
  {
    id: 'learning', label: 'Learning & Memorization', icon: GraduationCap,
    items: [
      live('learning', 'Hifz Dashboard', 'hifz-dashboard', 'memorization daily'),
      to('/admin/users?view=hifz', 'Hifz Learners', { count: 'hifz', keywords: 'memorization' }),
      live('learning', 'Memorization Progress', 'memorization-progress'),
      live('learning', 'Recitation Attempts', 'recitation-attempts'),
      live('learning', 'Mistakes & Accuracy', 'mistakes-accuracy', 'errors'),
      soon('learning', 'Revision History', undefined, 'Hifz attempts are stored, but revisions are not tracked as a separate record, so there is no revision history to list. See Recitation Attempts for every practice attempt.'),
      live('learning', 'Learning Goals', 'learning-goals', 'daily goals'),
      live('learning', 'Reading Streaks', 'reading-streaks', 'daily progress'),
      soon('learning', 'Prayer Learning', undefined, 'The platform has no prayer-learning feature, so no data is stored for it.'),
    ],
  },
  {
    id: 'tools', label: 'Islamic Tools', icon: Wrench,
    items: [
      ...list('tools', ['Prayer Times', 'Qibla Direction', 'Islamic Calendar', 'Ramadan', 'Duas & Adhkar', 'Daily Ayah']),
      to('/admin/messages', 'Daily Motivation', { keywords: 'messages motivational' }),
      ...list('tools', ['Zakat Calculator', 'Inheritance Calculator', 'Tasbeeh Counter']),
    ],
  },
  { id: 'engagement', label: 'User Engagement', icon: Activity, items: [
    live('engagement', 'Reading Sessions', 'reading-sessions', 'reads daily'),
    soon('engagement', 'Listening Sessions', undefined, NO_PLAYBACK),
    live('engagement', 'Bookmarks Analytics', 'bookmarks-analytics', 'saved ayahs'),
    soon('engagement', 'Favorites Analytics', undefined, 'The platform has no separate favorites feature; saved ayahs are bookmarks. See Bookmarks Analytics.'),
    live('engagement', 'Reading Goals', 'learning-goals', 'daily goals'),
    live('engagement', 'Search History Analytics', 'search-history'),
    live('engagement', 'Popular Searches', 'popular-searches'),
    live('engagement', 'Searches Without Results', 'searches-without-results', 'zero results'),
    soon('engagement', 'Feature Usage', undefined, 'Feature clicks and page interactions are not tracked, so per-feature usage cannot be reported without estimating.'),
    soon('engagement', 'User Retention', undefined, NO_RETENTION),
  ] },
  {
    id: 'marketing', label: 'Marketing & Communication', icon: Megaphone,
    items: [
      soon('marketing', 'Campaign Dashboard'),
      to('/admin/campaigns', 'All Campaigns', { keywords: 'marketing publish' }),
      soon('marketing', 'Create Campaign'),
      to('/admin/email', 'Email Studio', { keywords: 'templates smtp send' }),
      to('/admin/email/templates', 'Email Templates'),
      to('/admin/email/audience', 'Email Subscribers', { keywords: 'audience' }),
      ...list('marketing', ['Push Notifications', 'Notification Templates', 'Scheduled Notifications', 'In-App Announcements', 'Marketing Banners']),
      to('/admin/email/history', 'Delivery Reports', { keywords: 'email history' }),
    ],
  },
  {
    id: 'community', label: 'Community & Support', icon: LifeBuoy,
    items: [to('/admin/feedback', 'All Feedback', { keywords: 'reports bugs ideas' }), ...list('community', ['Feature Requests', 'Bug Reports', 'Translation Corrections', 'Content Reports', 'Contact Messages', 'Support Tickets', 'Testimonials', 'FAQs'])],
  },
  { id: 'finance', label: 'Donations & Finance', icon: HandCoins, items: list('finance', ['Donation Dashboard', 'All Donations', 'Recurring Donations', 'Donors', 'Transactions', 'Refunds', 'Payment Gateways', 'Financial Reports']) },
  {
    id: 'website', label: 'Website Management', icon: PanelsTopLeft,
    items: [...list('website', ['Homepage Management', 'Navigation Menus', 'Static Pages', 'Blog & Articles', 'Categories', 'Media Library', 'Banners', 'Footer Management', 'Privacy Policy', 'Terms & Conditions', 'About Us']), to('/admin/site-settings', 'Contact Information', { keywords: 'site settings website analytics' })],
  },
  { id: 'seo', label: 'SEO, AEO & AI Visibility', icon: SearchCheck, items: list('seo', ['SEO Dashboard', 'Page Metadata', 'Keywords', 'Structured Data', 'Open Graph Settings', 'XML Sitemap', 'Robots.txt', 'LLMs.txt', 'AI Crawler Management', 'Search Console', 'Google Analytics', 'Core Web Vitals', 'Broken Links', 'Redirect Management', 'Indexing Status', 'SEO Audit']) },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3, items: [
    live('analytics', 'Analytics Overview', 'analytics-overview', 'summary kpi'),
    soon('analytics', 'Real-Time Visitors', undefined, 'Visits are stored as anonymous daily totals, not a live stream, so there is no real-time count. See Daily Active Users.'),
    live('analytics', 'User Growth', 'user-growth', 'registrations signups'),
    live('analytics', 'Daily Active Users', 'daily-active-users', 'dau'),
    live('analytics', 'Monthly Active Users', 'monthly-active-users', 'mau'),
    soon('analytics', 'Geographic Analytics', undefined, 'Visitor location is not recorded (no IP or country is stored), so no geographic figures can be shown.'),
    soon('analytics', 'Device Analytics', undefined, 'Device and browser details are not recorded, so no device figures can be shown.'),
    live('analytics', 'Traffic Sources', 'traffic-sources', 'referrer'),
    live('analytics', 'Popular Surahs', 'popular-surahs', 'most read'),
    soon('analytics', 'Popular Reciters', undefined, NO_PLAYBACK),
    live('analytics', 'Reading Analytics', 'reading-sessions', 'reads daily'),
    soon('analytics', 'Listening Analytics', undefined, NO_PLAYBACK),
    live('analytics', 'Hifz Analytics', 'hifz-dashboard', 'memorization'),
    live('analytics', 'Search Analytics', 'search-history'),
    live('analytics', 'Engagement Analytics', 'analytics-overview'),
    soon('analytics', 'Retention & Cohorts', undefined, NO_RETENTION),
    soon('analytics', 'Custom Reports', undefined, 'There is no report builder yet. The live analytics pages above each export to CSV.'),
    soon('analytics', 'Export Reports', undefined, 'There is no scheduled or bulk report export yet. Every live table has its own CSV button.'),
  ] },
  { id: 'mobile', label: 'Mobile Applications', icon: Smartphone, items: list('mobile', ['Application Overview', 'Android Settings', 'iOS Settings', 'App Versions', 'Force Update Settings', 'App Maintenance', 'Deep Links', 'Mobile Analytics', 'Crash Reports', 'App Store Links']) },
  {
    id: 'integrations', label: 'Integrations', icon: Plug,
    items: [
      to('/admin/reciters', 'Quran Foundation API', { keywords: 'qf sync' }),
      ...list('integrations', ['External Content Providers', 'Google Analytics', 'Google Search Console', 'Firebase']),
      to('/admin/email/settings', 'SMTP Configuration', { keywords: 'mail email' }),
      ...list('integrations', ['Payment Integrations', 'Storage Providers', 'CDN Configuration', 'Webhooks', 'API Configuration']),
    ],
  },
  { id: 'system', label: 'System Management', icon: Server, items: [
    live('system', 'System Health', 'system-health', 'status'),
    live('system', 'API Health', 'api-health'),
    live('system', 'Database Status', 'database-status', 'postgres tables size'),
    live('system', 'Redis Cache', 'redis-cache'),
    soon('system', 'Background Jobs', undefined, 'There is no job queue. Reciter sync and email delivery run on in-process timers; sync runs are under Synchronization Logs and email delivery under Delivery Reports.'),
    soon('system', 'Scheduled Tasks', undefined, 'Scheduled work (reciter sync, email delivery) runs on in-process timers defined in code and is not stored, so there is no task list to show.'),
    soon('system', 'Queue Monitoring', undefined, 'There is no job queue to monitor.'),
    live('system', 'Failed Jobs', 'failed-sync-jobs', 'errors'),
    live('system', 'Synchronization Logs', 'content-synchronization', 'sync history'),
    soon('system', 'Application Logs', undefined, 'Application logs go to the hosting platform, not the database, so they cannot be listed here.'),
    soon('system', 'Error Monitoring', undefined, 'No error-tracking service is connected, so errors are not collected here.'),
    soon('system', 'Storage Usage', undefined, 'File-storage usage is not measured by the app. Database size is under Database Status.'),
    soon('system', 'Backup Management', undefined, 'Backups are handled by the hosting provider outside the app, so their status is not available here.'),
    soon('system', 'Maintenance Mode', undefined, 'There is no maintenance-mode switch in the platform.'),
  ] },
  { id: 'security', label: 'Security', icon: ShieldCheck, items: [soon('security', 'Security Dashboard'), to('/admin/users?view=admins', 'Admin Accounts', { keywords: 'staff administrators' })] },
];

export const ADMIN_NAV_FLAT: (AdminNavItem & { group: string })[] = ADMIN_NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })));

/** Route lookup for module pages (live data or placeholder): /admin/<group>/<slug>. */
export function findModule(groupSlug: string, pageSlug: string) {
  const href = `/admin/${groupSlug}/${pageSlug}`;
  for (const g of ADMIN_NAV) {
    const item = g.items.find((i) => (i.placeholder || i.resource) && i.href === href);
    if (item) return { group: g, item };
  }
  return null;
}

/** Active on its own path; user-list shortcuts also compare their `view` preset. */
export function isNavActive(item: AdminNavItem, pathname: string, view: string | null = null) {
  const [path, query] = item.href.split('?');
  if (path === '/admin/users') {
    if (pathname !== path) return false;
    return (new URLSearchParams(query).get('view') ?? null) === view;
  }
  if (item.exact) return pathname === path;
  return pathname === path || pathname.startsWith(`${path}/`);
}
