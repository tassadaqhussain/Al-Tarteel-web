import { api, apiBase, ApiError } from '@/lib/api';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'CONTENT_MANAGER' | 'SUPPORT_AGENT' | 'ANALYST' | 'USER';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'BLOCKED';
export type Engagement = 'active' | 'inactive' | 'never';

export const ROLE_LABEL: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  CONTENT_MANAGER: 'Content Manager',
  SUPPORT_AGENT: 'Support Agent',
  ANALYST: 'Analyst',
  USER: 'Registered User',
};
export const ROLES = Object.keys(ROLE_LABEL) as UserRole[];

export type AdminUserRow = {
  id: number;
  name: string | null;
  email: string | null;
  role: UserRole;
  effectiveRole: UserRole;
  status: UserStatus;
  statusReason: string | null;
  emailVerified: boolean;
  emailVerifiedAt: string | null;
  preferredLanguage: string | null;
  authProvider: 'password' | 'email_code';
  createdAt: string;
  lastActiveAt: string | null;
  engagement: Engagement;
  readingEvents: number;
  hifz: { attempts: number; memorizedAyahs: number; accuracy: number | null } | null;
};

export type UserList = { items: AdminUserRow[]; total: number; page: number; limit: number; pages: number };

export type UserStats = {
  definitions: { active: string; new: string; suspended: string };
  total: { value: number; previous: number; spark: number[] };
  active: { value: number; previous: null; spark: null; note: string };
  new: { value: number; previous: number; spark: number[] };
  suspended: { value: number; blocked: number; changedLast30Days: number };
  inactive: number;
  pending: number;
  unverified: number;
  hifzLearners: number;
  activeWindowDays: number;
};

export type Access = { userId: number; role: UserRole; roleLabel: string; permissions: string[]; grantableRoles: UserRole[] };

export type UserDetail = AdminUserRow & {
  theme: string;
  lastRead: { surah: number; ayah: number | null } | null;
  bookmarks: number;
  activeSessions: number;
  updatedAt: string;
  tracking: Record<string, boolean>;
};

export type UserActivity = {
  quran: {
    readingEvents: number;
    surahsRead: number;
    bookmarks: number;
    lastRead: { surah: string; surahNumber: number; ayah: number; at: string } | null;
    streak: number;
    history: { id: number; at: string; surah: string; surahNumber: number; ayah: number }[];
  };
  audio: { tracked: false; note: string };
  hifz: {
    attempts: number;
    correct: number;
    incorrect: number;
    accuracy: number | null;
    memorizedAyahs: number;
    completedSurahs: { number: number; name: string }[];
    currentTarget: null;
    targetNote: string;
    daily: { date: string; attempts: number; correct: number; avgAccuracy: number }[];
  };
  feedback: { items: { id: number; category: string; rating: number | null; message: string; createdAt: string }[]; statusTracked: boolean };
  donations: { tracked: false; note: string };
};

export type UserSessions = {
  active: { id: number; startedAt: string; expiresAt: string; device: string; ip: string | null }[];
  history: { id: number; at: string; device: string; ip: string | null; revoked: boolean }[];
  devices: string[];
  methods: string[];
};

export type AuditEntry = {
  id: number;
  actorId: number | null;
  actorEmail: string | null;
  action: string;
  targetUserId: number | null;
  reason: string | null;
  detail: Record<string, unknown> | null;
  createdAt: string;
};

export type RolesMatrix = {
  roles: { role: UserRole; label: string; rank: number; members: number; permissions: string[] }[];
  permissions: string[];
  note: string;
};

export type BulkResult = { requested: number; succeeded: number; failed: { id: number; error?: string }[] };

/** Filters live in the URL; this is the whitelist the server understands. */
export const FILTER_KEYS = [
  'q', 'status', 'role', 'engagement', 'createdFrom', 'createdTo', 'lastActiveFrom', 'lastActiveTo',
  'emailVerified', 'authProvider', 'hifz', 'language', 'sort', 'order', 'page', 'limit',
] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
/** `ids` is only used for exporting a selection; it is never kept in the URL. */
export type Filters = Partial<Record<FilterKey | 'ids', string>>;

const json = { 'Content-Type': 'application/json' };
const body = (b: unknown) => ({ method: 'POST', body: JSON.stringify(b ?? {}), headers: json });

export const usersApi = {
  access: () => api<Access>('/admin/users/access'),
  stats: () => api<UserStats>('/admin/users/stats'),
  list: (f: Filters, signal?: AbortSignal) => api<UserList>('/admin/users', { params: f, signal }),
  get: (id: number) => api<UserDetail>(`/admin/users/${id}`),
  activity: (id: number) => api<UserActivity>(`/admin/users/${id}/activity`),
  sessions: (id: number) => api<UserSessions>(`/admin/users/${id}/sessions`),
  audit: (id?: number, page = 1) => api<{ total: number; items: AuditEntry[] }>(id ? `/admin/users/${id}/audit` : '/admin/users/audit', { params: { page } }),
  roles: () => api<RolesMatrix>('/admin/users/roles'),
  create: (b: { name: string; email: string; role?: UserRole; preferredLanguage?: string; sendInvitation?: boolean }) =>
    api<{ user: AdminUserRow; invitationSent: boolean | null }>('/admin/users', body(b)),
  update: (id: number, b: { name?: string; email?: string; role?: UserRole; preferredLanguage?: string; reason?: string }) =>
    api<{ user: AdminUserRow; changed: string[] }>(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(b), headers: json }),
  suspend: (id: number, b: { status?: 'SUSPENDED' | 'BLOCKED'; reason: string }) => api<{ user: AdminUserRow }>(`/admin/users/${id}/suspend`, body(b)),
  reactivate: (id: number, reason?: string) => api<{ user: AdminUserRow }>(`/admin/users/${id}/reactivate`, body({ reason })),
  revokeSessions: (id: number, reason?: string) => api<{ revoked: number }>(`/admin/users/${id}/revoke-sessions`, body({ reason })),
  passwordReset: (id: number) => api<{ ok: true }>(`/admin/users/${id}/password-reset`, body({})),
  resendVerification: (id: number) => api<{ ok: true }>(`/admin/users/${id}/resend-verification`, body({})),
  remove: (id: number, reason: string) => api<{ ok: true }>(`/admin/users/${id}`, { method: 'DELETE', body: JSON.stringify({ reason }), headers: json }),
  bulk: (b: { action: 'suspend' | 'reactivate' | 'revoke-sessions' | 'change-role' | 'send-email'; ids: number[]; reason?: string; role?: UserRole; subject?: string; message?: string }) =>
    api<BulkResult>('/admin/users/bulk-actions', body(b)),
  /** CSV is fetched with the session cookie and saved from memory, so the URL never carries filters or tokens. */
  async exportCsv(f: Filters) {
    const url = new URL(`${apiBase()}/admin/users/export`);
    Object.entries(f).forEach(([k, v]) => v && !['page', 'limit'].includes(k) && url.searchParams.set(k, v));
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) throw new ApiError(res.status, res.status === 403 ? 'You do not have permission to export users' : 'Export failed');
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  },
};

export function can(access: Access | null | undefined, permission: string) {
  return !!access?.permissions.includes(permission);
}

export function formatDate(iso: string | null | undefined, withTime = false) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' });
}

export function relativeTime(iso: string | null | undefined) {
  if (!iso) return 'Never';
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'Just now';
  const steps: [number, number, string][] = [[3600, 60, 'min'], [86400, 3600, 'h'], [2592000, 86400, 'd'], [31536000, 2592000, 'mo'], [Infinity, 31536000, 'y']];
  const [, size, label] = steps.find(([limit]) => s < limit)!;
  return `${Math.floor(s / size)}${label} ago`;
}
