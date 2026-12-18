/**
 * Runs the user-management service against the real database (DATABASE_URL). It only creates
 * and removes its own `@qa-users.test` accounts. Skipped automatically when the database is unreachable.
 */
import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { MailService } from '../../mail/mail.service';
import type { CryptoProvider } from '../../crypto/crypto-provider';
import { AdminUsersService, type Actor } from './admin-users.service';

const DOMAIN = '@qa-users.test';
const prisma = new PrismaService();
const sent: { to: string; subject: string }[] = [];
const mail = { sendMail: async (m: { to: string; subject: string }) => (sent.push(m), true) } as unknown as MailService;
const crypto = { randomToken: () => Math.random().toString(36).slice(2).padEnd(32, 'x'), digest: (s: string) => `d_${s}_${Math.random()}` } as unknown as CryptoProvider;
const svc = new AdminUsersService(prisma, mail, crypto);

const superAdmin: Actor = { userId: 900001, email: 'qa-super@qa-users.test', role: 'SUPER_ADMIN' };
const admin: Actor = { userId: 900002, email: 'qa-admin@qa-users.test', role: 'ADMIN' };
const created: number[] = [];
let dbUp = false;

async function make(name: string, extra: Partial<{ role: 'ADMIN' | 'SUPPORT_AGENT' | 'USER' | 'SUPER_ADMIN' }> = {}, actor: Actor = superAdmin) {
  const r = await svc.create(actor, { name, email: `${name.toLowerCase().replace(/\W+/g, '.')}${Date.now()}${Math.floor(Math.random() * 1e4)}${DOMAIN}`, sendInvitation: false, ...extra });
  created.push(r.user.id);
  return r.user;
}

beforeAll(async () => {
  try {
    await prisma.$connect();
    await prisma.user.count();
    dbUp = true;
  } catch {
    dbUp = false;
  }
});
afterAll(async () => {
  if (dbUp) {
    await prisma.adminAuditLog.deleteMany({ where: { OR: [{ actorId: { in: [superAdmin.userId, admin.userId] } }, { targetUserId: { in: created } }] } });
    await prisma.user.deleteMany({ where: { OR: [{ id: { in: created } }, { email: { endsWith: DOMAIN } }] } });
  }
  await prisma.$disconnect();
});

const run = (name: string, fn: () => Promise<void>) => it(name, async () => { if (!dbUp) return; await fn(); });

describe('AdminUsersService (database)', () => {
  run('creates a user, rejects duplicates, and records an audit entry', async () => {
    const u = await make('Amina Test');
    expect(u.status).toBe('ACTIVE');
    await expect(svc.create(superAdmin, { name: 'Dup', email: u.email!, sendInvitation: false })).rejects.toThrow(ConflictException);
    const audit = await svc.audit(u.id);
    expect(audit.items.map((a) => a.action)).toContain('user.create');
  });

  run('sends an invitation and leaves the account pending until accepted', async () => {
    sent.length = 0;
    const r = await svc.create(superAdmin, { name: 'Invitee', email: `invitee${Date.now()}${DOMAIN}`, sendInvitation: true });
    created.push(r.user.id);
    expect(r.user.status).toBe('PENDING');
    expect(r.invitationSent).toBe(true);
    expect(sent[0].subject).toMatch(/invited/i);
    const tokens = await prisma.passwordResetToken.count({ where: { userId: r.user.id } });
    expect(tokens).toBe(1);
  });

  run('filters, searches, sorts and paginates on the server', async () => {
    const a = await make('Zed Filter');
    const b = await make('Alpha Filter', { role: 'SUPPORT_AGENT' });
    const res = await svc.list({ q: 'filter', limit: '10', sort: 'name', order: 'asc' });
    const mine = res.items.filter((i) => [a.id, b.id].includes(i.id));
    expect(mine.map((i) => i.id)).toEqual([b.id, a.id]);
    expect((await svc.list({ q: String(a.id) })).items.some((i) => i.id === a.id)).toBe(true);
    expect((await svc.list({ role: 'support_agent', q: 'filter' })).items.every((i) => i.role === 'SUPPORT_AGENT')).toBe(true);
    expect((await svc.list({ emailVerified: 'false', ids: `${a.id},${b.id}` })).total).toBe(2);
    expect((await svc.list({ hifz: 'enrolled', ids: `${a.id}` })).total).toBe(0);
    const p1 = await svc.list({ q: 'filter', limit: '10', page: '1' });
    expect(p1.limit).toBe(10);
    expect((await svc.list({ limit: '7' })).limit).toBe(25); // unsupported page sizes fall back
  });

  run('requires a reason, then suspends, revokes sessions and reactivates', async () => {
    const u = await make('Suspend Me');
    await prisma.refreshToken.create({ data: { userId: u.id, tokenHash: `qa_${u.id}_${Date.now()}`, expiresAt: new Date(Date.now() + 1e6) } });
    await expect(svc.setStatus(superAdmin, u.id, 'SUSPENDED')).rejects.toThrow(BadRequestException);
    await svc.setStatus(superAdmin, u.id, 'SUSPENDED', 'Repeated abuse reports');
    expect((await prisma.user.findUnique({ where: { id: u.id } }))?.status).toBe('SUSPENDED');
    expect(await prisma.refreshToken.count({ where: { userId: u.id, revokedAt: null } })).toBe(0);
    await expect(svc.setStatus(superAdmin, u.id, 'ACTIVE')).resolves.toMatchObject({ unchanged: false });
    await expect(svc.setStatus(superAdmin, u.id, 'ACTIVE')).rejects.toThrow(BadRequestException); // already active
  });

  run('blocks self-lockout and privilege escalation', async () => {
    const self = await make('Self Admin', { role: 'ADMIN' });
    const selfActor: Actor = { userId: self.id, email: self.email, role: 'ADMIN' };
    await expect(svc.setStatus(selfActor, self.id, 'SUSPENDED', 'locking myself out')).rejects.toThrow(ForbiddenException);
    await expect(svc.remove(selfActor, self.id, 'deleting myself')).rejects.toThrow(ForbiddenException);
    await expect(svc.update(selfActor, self.id, { role: 'USER', reason: 'demote myself' })).rejects.toThrow(ForbiddenException);

    const target = await make('Peon');
    await expect(svc.update(admin, target.id, { role: 'SUPER_ADMIN', reason: 'sneaky promotion' })).rejects.toThrow(ForbiddenException);
    await expect(svc.update(admin, target.id, { role: 'ADMIN', reason: 'peer promotion' })).rejects.toThrow(ForbiddenException);
    await expect(svc.create(admin, { name: 'Evil', email: `evil${Date.now()}${DOMAIN}`, role: 'SUPER_ADMIN', sendInvitation: false })).rejects.toThrow(ForbiddenException);
    const ok = await svc.update(admin, target.id, { role: 'SUPPORT_AGENT', reason: 'support rota' });
    expect(ok.user.role).toBe('SUPPORT_AGENT');
    const peer = await make('Peer Admin', { role: 'ADMIN' });
    await expect(svc.setStatus(admin, peer.id, 'SUSPENDED', 'admin vs admin')).rejects.toThrow(ForbiddenException);
  });

  run('refuses to remove the last active super administrator', async () => {
    const lone = await make('Lone Super', { role: 'SUPER_ADMIN' });
    const count = jest.spyOn(prisma.user, 'count').mockResolvedValueOnce(0);
    await expect(svc.update(superAdmin, lone.id, { role: 'ADMIN', reason: 'demote the last super' })).rejects.toThrow(/last active Super Admin/);
    count.mockResolvedValueOnce(0);
    await expect(svc.setStatus(superAdmin, lone.id, 'SUSPENDED', 'suspend the last super')).rejects.toThrow(/last active Super Admin/);
    count.mockResolvedValueOnce(0);
    await expect(svc.remove(superAdmin, lone.id, 'delete the last super')).rejects.toThrow(/last active Super Admin/);
    count.mockRestore();
  });

  run('soft-deletes by scrubbing personal data and keeping the row', async () => {
    const u = await make('Delete Me');
    await prisma.bookmark.deleteMany({ where: { userId: u.id } });
    await svc.remove(superAdmin, u.id, 'User requested erasure');
    const row = await prisma.user.findUnique({ where: { id: u.id } });
    expect(row).toMatchObject({ email: null, name: null, passwordHash: null, status: 'BLOCKED' });
    expect(row?.deletedAt).toBeInstanceOf(Date);
    expect((await svc.list({ ids: String(u.id) })).total).toBe(0);
    await expect(svc.get(u.id)).rejects.toThrow(/not found/i);
    const log = await svc.audit(u.id);
    const localPart = u.email!.split('@')[0];
    expect(JSON.stringify(log.items)).not.toContain(localPart); // no plaintext email in the audit trail
  });

  run('applies bulk actions per user and reports partial failures', async () => {
    const a = await make('Bulk A');
    const b = await make('Bulk B', { role: 'ADMIN' });
    const res = await svc.bulkAuthorized(admin, { action: 'suspend', ids: [a.id, b.id], reason: 'bulk moderation' });
    expect(res.succeeded).toBe(1);
    expect(res.failed[0].id).toBe(b.id);
    await expect(svc.bulkAuthorized({ ...admin, role: 'ANALYST' }, { action: 'suspend', ids: [a.id], reason: 'not allowed' })).rejects.toThrow(ForbiddenException);
    await expect(svc.bulkAuthorized(admin, { action: 'suspend', ids: [a.id] })).rejects.toThrow(BadRequestException);
  });

  run('exports escaped CSV and neutralises formulas', async () => {
    const u = await make('=HYPERLINK("http://evil")');
    const csv = await svc.exportCsv(superAdmin, { ids: String(u.id) });
    const lines = csv.trim().split('\r\n');
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain(`"'=HYPERLINK(""http://evil"")"`);
    expect(csv).not.toMatch(/password/i);
  });

  run('reports stats consistent with the list', async () => {
    const s = await svc.stats();
    const all = await svc.list({ limit: '10' });
    expect(s.total.value).toBe(all.total);
    expect(s.new.spark).toHaveLength(14);
    expect(s.active.value).toBeLessThanOrEqual(s.total.value);
  });
});
