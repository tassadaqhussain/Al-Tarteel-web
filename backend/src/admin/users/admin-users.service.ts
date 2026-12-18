import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type UserRole, type UserStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../../mail/mail.service';
import { CRYPTO_PROVIDER, type CryptoProvider } from '../../crypto/crypto-provider';
import { escapeHtml } from '../../mail/user-email.template';
import { parseAdminEmails } from '../admin.util';
import { toCsv } from './csv';
import {
  can,
  canGrantRole,
  canManageRole,
  PERMISSIONS,
  ROLE_RANK,
  permissionsFor,
  ROLE_LABEL,
  ROLE_PERMISSIONS,
  ROLES,
  type Permission,
} from './permissions';
import type { BulkActionDto, CreateUserDto, UpdateUserDto } from './dto';

export type Actor = { userId: number; email: string | null; role: UserRole; ip?: string };

export const ACTIVE_WINDOW_DAYS = 30;
const DAY = 86_400_000;
export const PAGE_SIZES = [10, 25, 50, 100] as const;
const SORTABLE = new Set(['id', 'name', 'email', 'createdAt', 'lastActiveAt', 'role', 'status']);
const EXPORT_CAP = 20_000;

export type ListQuery = {
  q?: string;
  status?: string;
  role?: string;
  engagement?: string;
  createdFrom?: string;
  createdTo?: string;
  lastActiveFrom?: string;
  lastActiveTo?: string;
  emailVerified?: string;
  authProvider?: string;
  hifz?: string;
  language?: string;
  ids?: string;
  sort?: string;
  order?: string;
  page?: string;
  limit?: string;
};

function parseDate(v: string | undefined, endOfDay = false): Date | undefined {
  if (!v) return undefined;
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z` : v);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/** Deterministic mask for network identifiers shown to admins. */
export function maskIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  if (ip.includes(':')) return `${ip.split(':').slice(0, 3).join(':')}:…`;
  const p = ip.split('.');
  return p.length === 4 ? `${p[0]}.${p[1]}.•.•` : '•••';
}

/** Short device label from a user-agent string. The raw string is never returned. */
export function describeAgent(ua: string | null | undefined): string {
  if (!ua) return 'Unknown device';
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const os = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Unknown OS';
  return `${browser} on ${os}`;
}

type UserRow = Prisma.UserGetPayload<{ select: typeof LIST_SELECT }>;
const LIST_SELECT = {
  id: true, name: true, email: true, role: true, status: true, statusReason: true, emailVerifiedAt: true,
  preferredLanguage: true, lastActiveAt: true, createdAt: true, isAdmin: true, passwordHash: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class AdminUsersService {
  private readonly logger = new Logger(AdminUsersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    @Inject(CRYPTO_PROVIDER) private readonly crypto: CryptoProvider,
  ) {}

  /* ── access ─────────────────────────────────────────────────────────── */

  access(actor: Actor) {
    return {
      userId: actor.userId,
      role: actor.role,
      roleLabel: ROLE_LABEL[actor.role],
      permissions: permissionsFor(actor.role),
      grantableRoles: ROLES.filter((r) => canGrantRole(actor.role, r)),
    };
  }

  async rolesMatrixWithCounts() {
    const counts = await this.prisma.user.groupBy({ by: ['role'], where: { deletedAt: null }, _count: { _all: true } });
    const byRole = new Map(counts.map((c) => [c.role, c._count._all]));
    return {
      roles: ROLES.map((role) => ({ role, label: ROLE_LABEL[role], rank: ROLE_RANK[role], members: byRole.get(role) ?? 0, permissions: ROLE_PERMISSIONS[role] })),
      permissions: PERMISSIONS,
      note: 'Legacy administrators (ADMIN_EMAILS / is_admin) always act as Super Admin.',
    };
  }

  /** Role changes need users.manage_roles in addition to users.edit. */
  async updateAuthorized(actor: Actor, id: number, dto: UpdateUserDto) {
    if (dto.role !== undefined && !can(actor.role, 'users.manage_roles')) throw new ForbiddenException('You do not have permission to manage roles');
    return this.update(actor, id, dto);
  }

  /** Bulk actions map to the same permissions as their single-user equivalents. */
  async bulkAuthorized(actor: Actor, dto: BulkActionDto) {
    const need: Record<BulkActionDto['action'], Permission> = {
      suspend: 'users.suspend', reactivate: 'users.suspend', 'revoke-sessions': 'users.revoke_sessions',
      'change-role': 'users.manage_roles', 'send-email': 'users.send_email',
    };
    if (!can(actor.role, need[dto.action])) throw new ForbiddenException('You do not have permission to perform this bulk action');
    return this.bulk(actor, dto);
  }

  /* ── list ───────────────────────────────────────────────────────────── */

  private where(query: ListQuery): Prisma.UserWhereInput {
    const and: Prisma.UserWhereInput[] = [{ deletedAt: null }];
    const q = query.q?.trim();
    if (q) {
      const or: Prisma.UserWhereInput[] = [
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
      if (/^\d{1,9}$/.test(q)) or.push({ id: Number(q) });
      and.push({ OR: or });
    }
    const status = query.status?.toUpperCase();
    if (status && ['PENDING', 'ACTIVE', 'SUSPENDED', 'BLOCKED'].includes(status)) and.push({ status: status as UserStatus });
    // `role` may hold several comma-separated roles (used by the "Admin Users" shortcut).
    const roles = (query.role?.toUpperCase().split(',') ?? []).filter((r) => (ROLES as string[]).includes(r)) as UserRole[];
    if (roles.length) and.push({ role: { in: roles } });
    const since = new Date(Date.now() - ACTIVE_WINDOW_DAYS * DAY);
    if (query.engagement === 'active') and.push({ status: 'ACTIVE', lastActiveAt: { gte: since } });
    if (query.engagement === 'inactive') and.push({ status: 'ACTIVE', OR: [{ lastActiveAt: null }, { lastActiveAt: { lt: since } }] });
    const cf = parseDate(query.createdFrom), ct = parseDate(query.createdTo, true);
    if (cf || ct) and.push({ createdAt: { ...(cf && { gte: cf }), ...(ct && { lte: ct }) } });
    const lf = parseDate(query.lastActiveFrom), lt = parseDate(query.lastActiveTo, true);
    if (lf || lt) and.push({ lastActiveAt: { ...(lf && { gte: lf }), ...(lt && { lte: lt }) } });
    if (query.emailVerified === 'true') and.push({ emailVerifiedAt: { not: null } });
    if (query.emailVerified === 'false') and.push({ emailVerifiedAt: null });
    if (query.authProvider === 'password') and.push({ passwordHash: { not: null } });
    if (query.authProvider === 'email_code') and.push({ passwordHash: null });
    if (query.hifz === 'enrolled') and.push({ hifzAttempts: { some: {} } });
    if (query.hifz === 'none') and.push({ hifzAttempts: { none: {} } });
    if (query.language) and.push({ preferredLanguage: query.language.slice(0, 10) });
    if (query.ids) {
      const ids = query.ids.split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 500);
      and.push({ id: { in: ids } });
    }
    return { AND: and };
  }

  private orderBy(query: ListQuery): Prisma.UserOrderByWithRelationInput[] {
    const key = SORTABLE.has(query.sort ?? '') ? (query.sort as string) : 'createdAt';
    const dir = query.order === 'asc' ? 'asc' : 'desc';
    const primary = key === 'lastActiveAt' ? { lastActiveAt: { sort: dir, nulls: 'last' as const } } : { [key]: dir };
    return [primary as Prisma.UserOrderByWithRelationInput, { id: 'desc' }];
  }

  private serialize(u: UserRow, extra?: { readingEvents: number; attempts: number; memorized: number; accuracy: number | null }) {
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      effectiveRole: u.isAdmin ? 'SUPER_ADMIN' : u.role,
      status: u.status,
      statusReason: u.statusReason,
      emailVerified: !!u.emailVerifiedAt,
      emailVerifiedAt: u.emailVerifiedAt,
      preferredLanguage: u.preferredLanguage,
      authProvider: u.passwordHash ? 'password' : 'email_code',
      createdAt: u.createdAt,
      lastActiveAt: u.lastActiveAt,
      engagement: this.engagementOf(u),
      readingEvents: extra?.readingEvents ?? 0,
      hifz: extra ? { attempts: extra.attempts, memorizedAyahs: extra.memorized, accuracy: extra.accuracy } : null,
    };
  }

  /** Engagement is derived from activity and is deliberately independent of account status. */
  private engagementOf(u: { lastActiveAt: Date | null }): 'active' | 'inactive' | 'never' {
    if (!u.lastActiveAt) return 'never';
    return u.lastActiveAt.getTime() >= Date.now() - ACTIVE_WINDOW_DAYS * DAY ? 'active' : 'inactive';
  }

  private async rowStats(ids: number[]) {
    const map = new Map<number, { readingEvents: number; attempts: number; memorized: number; accuracy: number | null }>();
    if (!ids.length) return map;
    const [reads, hifz] = await Promise.all([
      this.prisma.readingHistory.groupBy({ by: ['userId'], where: { userId: { in: ids } }, _count: { _all: true } }),
      this.prisma.$queryRaw<{ user_id: number; attempts: bigint; memorized: bigint; accuracy: number | null }[]>`
        SELECT user_id, COUNT(*) AS attempts,
               COUNT(DISTINCT CASE WHEN is_correct THEN surah_number * 1000 + ayah_number END) AS memorized,
               AVG(accuracy) AS accuracy
        FROM hifz_attempts WHERE user_id IN (${Prisma.join(ids)}) GROUP BY user_id`,
    ]);
    for (const id of ids) map.set(id, { readingEvents: 0, attempts: 0, memorized: 0, accuracy: null });
    for (const r of reads) map.get(r.userId)!.readingEvents = r._count._all;
    for (const h of hifz) {
      const m = map.get(h.user_id)!;
      m.attempts = Number(h.attempts);
      m.memorized = Number(h.memorized);
      m.accuracy = h.accuracy === null ? null : Math.round(Number(h.accuracy) * 10) / 10;
    }
    return map;
  }

  async list(query: ListQuery) {
    const limit = (PAGE_SIZES as readonly number[]).includes(Number(query.limit)) ? Number(query.limit) : 25;
    const page = Math.max(1, Math.floor(Number(query.page)) || 1);
    const where = this.where(query);
    const [total, rows] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({ where, select: LIST_SELECT, orderBy: this.orderBy(query), skip: (page - 1) * limit, take: limit }),
    ]);
    const stats = await this.rowStats(rows.map((r) => r.id));
    return {
      items: rows.map((r) => this.serialize(r, stats.get(r.id))),
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  /* ── stats ──────────────────────────────────────────────────────────── */

  async stats() {
    const now = Date.now();
    const d30 = new Date(now - 30 * DAY);
    const d60 = new Date(now - 60 * DAY);
    const dActive = new Date(now - ACTIVE_WINDOW_DAYS * DAY);
    const live = { deletedAt: null };
    const [total, totalAtPeriodStart, byStatus, active, inactive, newCur, newPrev, verified, hifzLearners, suspendedRecent, signupRows] = await Promise.all([
      this.prisma.user.count({ where: live }),
      this.prisma.user.count({ where: { ...live, createdAt: { lt: d30 } } }),
      this.prisma.user.groupBy({ by: ['status'], where: live, _count: { _all: true } }),
      this.prisma.user.count({ where: { ...live, status: 'ACTIVE', lastActiveAt: { gte: dActive } } }),
      this.prisma.user.count({ where: { ...live, status: 'ACTIVE', OR: [{ lastActiveAt: null }, { lastActiveAt: { lt: dActive } }] } }),
      this.prisma.user.count({ where: { ...live, createdAt: { gte: d30 } } }),
      this.prisma.user.count({ where: { ...live, createdAt: { gte: d60, lt: d30 } } }),
      this.prisma.user.count({ where: { ...live, emailVerifiedAt: { not: null } } }),
      this.prisma.$queryRaw<{ n: bigint }[]>`SELECT COUNT(DISTINCT h.user_id) AS n FROM hifz_attempts h JOIN users u ON u.id = h.user_id WHERE u.deleted_at IS NULL`,
      this.prisma.user.count({ where: { ...live, status: { in: ['SUSPENDED', 'BLOCKED'] }, statusChangedAt: { gte: d30 } } }),
      this.prisma.$queryRaw<{ d: string; n: bigint }[]>`
        SELECT to_char(date_trunc('day', created_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS d, COUNT(*) AS n
        FROM users WHERE deleted_at IS NULL AND created_at >= ${new Date(now - 13 * DAY)}
        GROUP BY 1`,
    ]);
    const status = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all])) as Partial<Record<UserStatus, number>>;
    const perDay = new Map(signupRows.map((r) => [r.d, Number(r.n)]));
    const signups: number[] = [];
    for (let i = 13; i >= 0; i--) signups.push(perDay.get(new Date(now - i * DAY).toISOString().slice(0, 10)) ?? 0);
    // Cumulative total per day over the same window, anchored on the real count before the window.
    let run = total - signups.reduce((a, b) => a + b, 0);
    const totalSpark = signups.map((n) => (run += n));
    return {
      definitions: {
        active: `Account status Active and signed in or refreshed a session within the last ${ACTIVE_WINDOW_DAYS} days.`,
        new: 'Registered within the last 30 days.',
        suspended: 'Account status Suspended. Blocked accounts are counted separately.',
      },
      total: { value: total, previous: totalAtPeriodStart, spark: totalSpark },
      active: { value: active, previous: null, spark: null, note: 'No historical activity snapshots exist, so no period comparison is shown.' },
      new: { value: newCur, previous: newPrev, spark: signups },
      suspended: { value: status.SUSPENDED ?? 0, blocked: status.BLOCKED ?? 0, changedLast30Days: suspendedRecent },
      inactive,
      pending: status.PENDING ?? 0,
      unverified: total - verified,
      hifzLearners: Number(hifzLearners[0]?.n ?? 0),
      activeWindowDays: ACTIVE_WINDOW_DAYS,
    };
  }

  /* ── detail ─────────────────────────────────────────────────────────── */

  private async load(id: number) {
    const u = await this.prisma.user.findFirst({ where: { id, deletedAt: null }, select: { ...LIST_SELECT, theme: true, lastReadSurahId: true, lastReadAyahNumber: true, updatedAt: true } });
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  async get(id: number) {
    const u = await this.load(id);
    const [stats, bookmarks, activeSessions] = await Promise.all([
      this.rowStats([id]),
      this.prisma.bookmark.count({ where: { userId: id } }),
      this.prisma.refreshToken.count({ where: { userId: id, revokedAt: null, expiresAt: { gt: new Date() } } }),
    ]);
    return {
      ...this.serialize(u, stats.get(id)),
      theme: u.theme,
      lastRead: u.lastReadSurahId ? { surah: u.lastReadSurahId, ayah: u.lastReadAyahNumber } : null,
      bookmarks,
      activeSessions,
      updatedAt: u.updatedAt,
      tracking: {
        country: false, platform: false, audioListening: false, downloads: false, donations: false, feedbackStatus: false,
      },
    };
  }

  async activity(id: number) {
    await this.load(id);
    const [reading, distinctSurahs, recent, bookmarks, progress, hifzTotals, completed, daily, feedback] = await Promise.all([
      this.prisma.readingHistory.count({ where: { userId: id } }),
      this.prisma.$queryRaw<{ n: bigint }[]>`SELECT COUNT(DISTINCT a.surah_id) AS n FROM reading_history r JOIN ayahs a ON a.id = r.ayah_id WHERE r.user_id = ${id}`,
      this.prisma.readingHistory.findMany({
        where: { userId: id }, orderBy: { readAt: 'desc' }, take: 25,
        select: { id: true, readAt: true, ayah: { select: { number: true, surah: { select: { id: true, nameSimple: true } } } } },
      }),
      this.prisma.bookmark.count({ where: { userId: id } }),
      this.prisma.dailyProgress.findMany({ where: { userId: id }, orderBy: { date: 'desc' }, take: 400, select: { date: true, ayahsRead: true, goalCompleted: true } }),
      this.prisma.$queryRaw<{ attempts: bigint; correct: bigint; memorized: bigint; accuracy: number | null }[]>`
        SELECT COUNT(*) AS attempts, COUNT(*) FILTER (WHERE is_correct) AS correct,
               COUNT(DISTINCT CASE WHEN is_correct THEN surah_number * 1000 + ayah_number END) AS memorized, AVG(accuracy) AS accuracy
        FROM hifz_attempts WHERE user_id = ${id}`,
      this.prisma.$queryRaw<{ surah_number: number; name: string }[]>`
        SELECT s.id AS surah_number, s."name_simple" AS name
        FROM (SELECT surah_number, COUNT(DISTINCT ayah_number) AS c FROM hifz_attempts WHERE user_id = ${id} AND is_correct GROUP BY surah_number) m
        JOIN surahs s ON s.id = m.surah_number AND s."number_of_ayahs" = m.c ORDER BY s.id`,
      this.prisma.hifzDailyStat.findMany({ where: { userId: id }, orderBy: { date: 'desc' }, take: 30, select: { date: true, attempts: true, correct: true, avgAccuracy: true } }),
      this.prisma.feedback.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' }, take: 20, select: { id: true, category: true, rating: true, message: true, createdAt: true } }),
    ]);
    const h = hifzTotals[0];
    const attempts = Number(h?.attempts ?? 0);
    const correct = Number(h?.correct ?? 0);
    return {
      quran: {
        readingEvents: reading,
        surahsRead: Number(distinctSurahs[0]?.n ?? 0),
        bookmarks,
        lastRead: recent[0] ? { surah: recent[0].ayah.surah.nameSimple, surahNumber: recent[0].ayah.surah.id, ayah: recent[0].ayah.number, at: recent[0].readAt } : null,
        streak: this.streak(progress),
        history: recent.map((r) => ({ id: r.id, at: r.readAt, surah: r.ayah.surah.nameSimple, surahNumber: r.ayah.surah.id, ayah: r.ayah.number })),
      },
      audio: { tracked: false, note: 'Per-user listening, playback history and downloads are not recorded by the platform.' },
      hifz: {
        attempts,
        correct,
        incorrect: attempts - correct,
        accuracy: attempts ? Math.round((Number(h?.accuracy ?? 0)) * 10) / 10 : null,
        memorizedAyahs: Number(h?.memorized ?? 0),
        completedSurahs: completed.map((c) => ({ number: c.surah_number, name: c.name })),
        currentTarget: null as null,
        targetNote: 'A memorization target is not stored per learner.',
        daily: daily.reverse(),
      },
      feedback: { items: feedback.map((f) => ({ ...f, message: f.message.slice(0, 300) })), statusTracked: false },
      donations: { tracked: false, note: 'Donations are processed by Stripe and are not linked to user accounts in this database.' },
    };
  }

  private streak(rows: { date: string; ayahsRead: number; goalCompleted: boolean }[]) {
    const days = new Set(rows.filter((r) => r.ayahsRead > 0 || r.goalCompleted).map((r) => r.date));
    let n = 0;
    const cursor = new Date();
    if (!days.has(cursor.toISOString().slice(0, 10))) cursor.setUTCDate(cursor.getUTCDate() - 1);
    while (days.has(cursor.toISOString().slice(0, 10))) {
      n++;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    return n;
  }

  async sessions(id: number) {
    await this.load(id);
    const rows = await this.prisma.refreshToken.findMany({
      where: { userId: id, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' }, take: 50,
      select: { id: true, createdAt: true, expiresAt: true, userAgent: true, ip: true },
    });
    const recent = await this.prisma.refreshToken.findMany({
      where: { userId: id }, orderBy: { createdAt: 'desc' }, take: 30,
      select: { id: true, createdAt: true, userAgent: true, ip: true, revokedAt: true },
    });
    const dev = (ua: string | null) => describeAgent(ua);
    return {
      active: rows.map((s) => ({ id: s.id, startedAt: s.createdAt, expiresAt: s.expiresAt, device: dev(s.userAgent), ip: maskIp(s.ip) })),
      history: recent.map((s) => ({ id: s.id, at: s.createdAt, device: dev(s.userAgent), ip: maskIp(s.ip), revoked: !!s.revokedAt })),
      devices: [...new Set(recent.map((s) => dev(s.userAgent)))],
      methods: (await this.prisma.user.findUnique({ where: { id }, select: { passwordHash: true } }))?.passwordHash ? ['Password', 'Emailed sign-in code'] : ['Emailed sign-in code'],
    };
  }

  async audit(id?: number, limit = 50, page = 1) {
    const where: Prisma.AdminAuditLogWhereInput = id ? { targetUserId: id } : {};
    const [total, items] = await Promise.all([
      this.prisma.adminAuditLog.count({ where }),
      this.prisma.adminAuditLog.findMany({ where, orderBy: { createdAt: 'desc' }, take: Math.min(limit, 100), skip: (page - 1) * Math.min(limit, 100) }),
    ]);
    return { total, items };
  }

  /* ── safety rules ───────────────────────────────────────────────────── */

  private effective(u: { role: UserRole; isAdmin: boolean; email: string | null }): UserRole {
    return u.isAdmin || (u.email && parseAdminEmails().includes(u.email.toLowerCase())) ? 'SUPER_ADMIN' : u.role;
  }

  private async assertCanManage(actor: Actor, target: { id: number; role: UserRole; isAdmin: boolean; email: string | null }, opts: { self?: 'deny' | 'allow' } = {}) {
    if (target.id === actor.userId && opts.self !== 'allow') throw new ForbiddenException('You cannot perform this action on your own account');
    if (target.id !== actor.userId && !canManageRole(actor.role, this.effective(target))) {
      throw new ForbiddenException('You cannot manage an account with an equal or higher role');
    }
  }

  /** Blocks any change that would leave no active super administrator. */
  private async assertNotLastSuperAdmin(target: { id: number; role: UserRole; isAdmin: boolean; email: string | null; status: UserStatus }) {
    if (this.effective(target) !== 'SUPER_ADMIN' || target.status !== 'ACTIVE') return;
    const emails = parseAdminEmails();
    const others = await this.prisma.user.count({
      where: {
        id: { not: target.id }, deletedAt: null, status: 'ACTIVE',
        OR: [{ role: 'SUPER_ADMIN' }, { isAdmin: true }, ...(emails.length ? [{ email: { in: emails } }] : [])],
      },
    });
    if (others === 0) throw new ConflictException('This is the last active Super Admin and cannot be demoted, suspended, blocked or deleted');
  }

  private requireReason(reason: string | undefined, what: string) {
    if (!reason || reason.trim().length < 5) throw new BadRequestException(`A reason of at least 5 characters is required to ${what}`);
    return reason.trim();
  }

  private async record(actor: Actor, action: string, targetUserId: number | null, reason?: string, detail?: Prisma.InputJsonValue) {
    await this.prisma.adminAuditLog.create({
      data: { actorId: actor.userId, actorEmail: actor.email, action, targetUserId, reason: reason ?? null, detail: detail ?? undefined },
    });
  }

  /* ── mutations ──────────────────────────────────────────────────────── */

  async create(actor: Actor, dto: CreateUserDto) {
    const role = dto.role ?? 'USER';
    if (!canGrantRole(actor.role, role)) throw new ForbiddenException('You cannot grant a role equal to or above your own');
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email }, select: { id: true, deletedAt: true } });
    if (existing) throw new ConflictException('An account with this email already exists');
    const invite = dto.sendInvitation !== false;
    const user = await this.prisma.user.create({
      data: { email: dto.email, name: dto.name, role, status: invite ? 'PENDING' : (dto.status ?? 'ACTIVE'), preferredLanguage: dto.preferredLanguage ?? null, statusChangedAt: new Date() },
      select: LIST_SELECT,
    });
    await this.record(actor, 'user.create', user.id, dto.reason, { role, invited: invite });
    let invitationSent: boolean | null = null;
    if (invite) invitationSent = await this.sendSetPasswordLink(user, 'invite');
    return { user: this.serialize(user), invitationSent };
  }

  async update(actor: Actor, id: number, dto: UpdateUserDto) {
    const target = await this.prisma.user.findFirst({ where: { id, deletedAt: null }, select: LIST_SELECT });
    if (!target) throw new NotFoundException('User not found');
    const data: Prisma.UserUpdateInput = {};
    const changes: Record<string, { from: unknown; to: unknown }> = {};
    if (dto.name !== undefined && dto.name !== target.name) { data.name = dto.name; changes.name = { from: target.name, to: dto.name }; }
    if (dto.preferredLanguage !== undefined && dto.preferredLanguage !== target.preferredLanguage) { data.preferredLanguage = dto.preferredLanguage || null; changes.preferredLanguage = { from: target.preferredLanguage, to: dto.preferredLanguage }; }
    if (dto.email !== undefined && dto.email !== target.email) {
      const clash = await this.prisma.user.findUnique({ where: { email: dto.email }, select: { id: true } });
      if (clash && clash.id !== id) throw new ConflictException('Another account already uses this email');
      // A changed address is unverified until the owner confirms it.
      data.email = dto.email; data.emailVerifiedAt = null; changes.email = { from: target.email, to: dto.email };
    }
    let revoke = false;
    if (dto.role !== undefined && dto.role !== target.role) {
      if (actor.userId === id) throw new ForbiddenException('You cannot change your own role');
      if (!canManageRole(actor.role, this.effective(target))) throw new ForbiddenException('You cannot manage an account with an equal or higher role');
      if (!canGrantRole(actor.role, dto.role)) throw new ForbiddenException('You cannot grant a role equal to or above your own');
      this.requireReason(dto.reason, 'change a role');
      if (dto.role !== 'SUPER_ADMIN') await this.assertNotLastSuperAdmin(target);
      data.role = dto.role; changes.role = { from: target.role, to: dto.role }; revoke = true;
    } else if (target.id !== actor.userId && !canManageRole(actor.role, this.effective(target))) {
      throw new ForbiddenException('You cannot manage an account with an equal or higher role');
    }
    if (!Object.keys(changes).length) return { user: this.serialize(target), changed: [] as string[] };
    const [user] = await this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data, select: LIST_SELECT }),
      ...(revoke ? [this.prisma.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })] : []),
    ]);
    await this.record(actor, changes.role ? 'user.role_change' : 'user.update', id, dto.reason, changes as unknown as Prisma.InputJsonValue);
    return { user: this.serialize(user), changed: Object.keys(changes) };
  }

  async setStatus(actor: Actor, id: number, next: 'SUSPENDED' | 'BLOCKED' | 'ACTIVE', reason?: string) {
    const target = await this.prisma.user.findFirst({ where: { id, deletedAt: null }, select: LIST_SELECT });
    if (!target) throw new NotFoundException('User not found');
    await this.assertCanManage(actor, target);
    if (next !== 'ACTIVE') {
      reason = this.requireReason(reason, next === 'BLOCKED' ? 'block an account' : 'suspend an account');
      await this.assertNotLastSuperAdmin(target);
    } else if (target.status !== 'SUSPENDED' && target.status !== 'BLOCKED') {
      throw new BadRequestException('Only suspended or blocked accounts can be reactivated');
    }
    if (target.status === next) return { user: this.serialize(target), unchanged: true };
    const [user] = await this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data: { status: next, statusReason: next === 'ACTIVE' ? null : reason, statusChangedAt: new Date() }, select: LIST_SELECT }),
      // Suspension takes effect immediately: refresh tokens are revoked (access tokens are rejected by the JWT strategy).
      ...(next !== 'ACTIVE' ? [this.prisma.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })] : []),
    ]);
    await this.record(actor, next === 'ACTIVE' ? 'user.reactivate' : next === 'BLOCKED' ? 'user.block' : 'user.suspend', id, reason, { from: target.status, to: next });
    return { user: this.serialize(user), unchanged: false };
  }

  async revokeSessions(actor: Actor, id: number, reason?: string) {
    const target = await this.prisma.user.findFirst({ where: { id, deletedAt: null }, select: LIST_SELECT });
    if (!target) throw new NotFoundException('User not found');
    if (target.id !== actor.userId) await this.assertCanManage(actor, target);
    const res = await this.prisma.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
    await this.record(actor, 'user.revoke_sessions', id, reason, { revoked: res.count });
    return { revoked: res.count };
  }

  /** Soft delete: PII is scrubbed, the row stays so foreign keys and aggregate analytics remain valid. */
  async remove(actor: Actor, id: number, reason?: string) {
    const target = await this.prisma.user.findFirst({ where: { id, deletedAt: null }, select: LIST_SELECT });
    if (!target) throw new NotFoundException('User not found');
    await this.assertCanManage(actor, target);
    reason = this.requireReason(reason, 'delete an account');
    await this.assertNotLastSuperAdmin(target);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id },
        data: { deletedAt: new Date(), email: null, name: null, passwordHash: null, role: 'USER', isAdmin: false, status: 'BLOCKED', statusReason: 'Deleted', statusChangedAt: new Date(), lastReadSurahId: null, lastReadAyahNumber: null, lastReadPage: null },
      }),
      this.prisma.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } }),
      this.prisma.passwordResetToken.updateMany({ where: { userId: id, usedAt: null }, data: { usedAt: new Date() } }),
      this.prisma.bookmark.deleteMany({ where: { userId: id } }),
      this.prisma.userMotivationPreference.deleteMany({ where: { userId: id } }),
    ]);
    await this.record(actor, 'user.delete', id, reason, { emailHash: target.email ? this.crypto.digest(target.email.toLowerCase()).slice(0, 16) : null });
    return { ok: true as const };
  }

  /* ── email-based workflows ──────────────────────────────────────────── */

  private async sendSetPasswordLink(user: { id: number; email: string | null; name: string | null }, kind: 'invite' | 'reset') {
    if (!user.email) return false;
    await this.prisma.passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: new Date() } });
    const raw = this.crypto.randomToken(32);
    const hours = kind === 'invite' ? 72 : 1;
    await this.prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: this.crypto.digest(raw), expiresAt: new Date(Date.now() + hours * 3_600_000) } });
    const origin = (process.env.FRONTEND_URL || 'http://localhost:3010').replace(/\/$/, '');
    const url = `${origin}/reset-password?token=${raw}`;
    const name = user.name?.trim() || 'there';
    const subject = kind === 'invite' ? 'You have been invited to QuranPilot' : 'Reset your QuranPilot password';
    const lead = kind === 'invite' ? 'An administrator created a QuranPilot account for you. Set a password to get started.' : 'An administrator sent you a link to reset your QuranPilot password.';
    const text = `Assalamu alaikum ${name},\n\n${lead}\n\n${url}\n\nThis link expires in ${hours === 1 ? '1 hour' : `${hours / 24} days`} and can be used once. If you did not expect this email, you can ignore it.`;
    const html = `<p>Assalamu alaikum ${escapeHtml(name)},</p><p>${escapeHtml(lead)}</p><p><a href="${escapeHtml(url)}">Set your password</a></p><p style="color:#617280;font-size:13px">This link expires in ${hours === 1 ? '1 hour' : `${hours / 24} days`} and can be used once. If you did not expect this email, you can ignore it.</p>`;
    try {
      return await this.mail.sendMail({ to: user.email, subject, text, html });
    } catch (err) {
      this.logger.warn(`Email to userId=${user.id} failed: ${(err as Error).message}`);
      return false;
    }
  }

  async sendPasswordReset(actor: Actor, id: number) {
    const target = await this.load(id);
    await this.assertCanManage(actor, target, { self: 'allow' });
    if (!target.email) throw new BadRequestException('This account has no email address');
    const sent = await this.sendSetPasswordLink(target, 'reset');
    await this.record(actor, 'user.password_reset_link', id, undefined, { delivered: sent });
    if (!sent) throw new ConflictException('The email could not be sent. Check the mail settings and try again.');
    return { ok: true as const };
  }

  async resendVerification(actor: Actor, id: number) {
    const target = await this.load(id);
    await this.assertCanManage(actor, target, { self: 'allow' });
    if (!target.email) throw new BadRequestException('This account has no email address');
    if (target.emailVerifiedAt) throw new BadRequestException('This email address is already verified');
    const pending = target.status === 'PENDING' || !target.passwordHash;
    let sent: boolean;
    if (target.status === 'PENDING') sent = await this.sendSetPasswordLink(target, 'invite');
    else {
      const origin = (process.env.FRONTEND_URL || 'http://localhost:3010').replace(/\/$/, '');
      const name = target.name?.trim() || 'there';
      sent = await this.mail.sendMail({
        to: target.email,
        subject: 'Confirm your QuranPilot email address',
        text: `Assalamu alaikum ${name},\n\nPlease confirm your email address by signing in with an emailed code: ${origin}/login\n\nIf you did not expect this email, you can ignore it.`,
        html: `<p>Assalamu alaikum ${escapeHtml(name)},</p><p>Please confirm your email address by <a href="${escapeHtml(origin)}/login">signing in with an emailed code</a>.</p>`,
      });
    }
    void pending;
    await this.record(actor, 'user.resend_verification', id, undefined, { delivered: sent });
    if (!sent) throw new ConflictException('The email could not be sent. Check the mail settings and try again.');
    return { ok: true as const };
  }

  /* ── bulk + export ──────────────────────────────────────────────────── */

  async bulk(actor: Actor, dto: BulkActionDto) {
    const ids = [...new Set(dto.ids)];
    const results: { id: number; ok: boolean; error?: string }[] = [];
    if (dto.action === 'change-role') {
      if (!dto.role) throw new BadRequestException('role is required');
      this.requireReason(dto.reason, 'change roles');
    }
    if (dto.action === 'send-email' && (!dto.subject || !dto.message)) throw new BadRequestException('subject and message are required');
    if (dto.action === 'suspend') this.requireReason(dto.reason, 'suspend accounts');
    for (const id of ids) {
      try {
        if (dto.action === 'suspend') await this.setStatus(actor, id, 'SUSPENDED', dto.reason);
        else if (dto.action === 'reactivate') await this.setStatus(actor, id, 'ACTIVE', dto.reason);
        else if (dto.action === 'revoke-sessions') await this.revokeSessions(actor, id, dto.reason);
        else if (dto.action === 'change-role') await this.update(actor, id, { role: dto.role, reason: dto.reason });
        else await this.emailOne(id, dto.subject!, dto.message!);
        results.push({ id, ok: true });
      } catch (e) {
        results.push({ id, ok: false, error: (e as Error).message });
      }
    }
    const okIds = results.filter((r) => r.ok).map((r) => r.id);
    await this.record(actor, `bulk.${dto.action}`, null, dto.reason, { requested: ids.length, succeeded: okIds.length, ids: ids.slice(0, 200), role: dto.role ?? null });
    return { requested: ids.length, succeeded: okIds.length, failed: results.filter((r) => !r.ok), results };
  }

  private async emailOne(id: number, subject: string, message: string) {
    const u = await this.load(id);
    if (!u.email) throw new BadRequestException('No email address');
    if (u.status === 'BLOCKED') throw new BadRequestException('Account is blocked');
    const ok = await this.mail.sendMail({
      to: u.email, subject,
      text: `Assalamu alaikum ${u.name?.trim() || 'there'},\n\n${message}\n\n— QuranPilot`,
      html: `<p>Assalamu alaikum ${escapeHtml(u.name?.trim() || 'there')},</p>${message.split(/\n{2,}/).map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`).join('')}<p>— QuranPilot</p>`,
    });
    if (!ok) throw new ConflictException('Email delivery failed');
  }

  async exportCsv(actor: Actor, query: ListQuery) {
    const where = this.where(query);
    const rows: UserRow[] = [];
    let cursor: number | undefined;
    while (rows.length < EXPORT_CAP) {
      const batch = await this.prisma.user.findMany({ where, select: LIST_SELECT, orderBy: { id: 'asc' }, take: 1000, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}) });
      if (!batch.length) break;
      rows.push(...batch);
      cursor = batch[batch.length - 1].id;
    }
    await this.record(actor, 'user.export', null, undefined, { rows: rows.length, filters: JSON.parse(JSON.stringify(query)) as Prisma.InputJsonValue });
    return toCsv(
      ['ID', 'Name', 'Email', 'Role', 'Account status', 'Email verified', 'Auth provider', 'Preferred language', 'Registered (UTC)', 'Last active (UTC)'],
      rows.map((u) => [u.id, u.name, u.email, ROLE_LABEL[u.role], u.status, u.emailVerifiedAt ? 'yes' : 'no', u.passwordHash ? 'password' : 'email_code', u.preferredLanguage, u.createdAt, u.lastActiveAt]),
    );
  }
}

export type { Permission };
