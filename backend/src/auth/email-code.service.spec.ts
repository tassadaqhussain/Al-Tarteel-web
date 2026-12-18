import { HttpException, UnauthorizedException } from '@nestjs/common';
import { EmailCodeService } from './email-code.service';
import { NodeCryptoProvider } from '../crypto/crypto-provider';
import { KeyManager } from '../crypto/key-manager';

type Row = { id: number; email: string; codeHash: string; expiresAt: Date; attempts: number; consumedAt: Date | null; createdAt: Date };

function setup() {
  const rows: Row[] = [];
  let id = 1;
  const users: { id: number; email: string; name: string; emailVerifiedAt?: Date | null; status?: string }[] = [];
  const sent: { to: string; text: string }[] = [];
  const prisma = {
    emailLoginCode: {
      findMany: async ({ where }: any) =>
        rows.filter((r) => r.email === where.email && r.createdAt > where.createdAt.gt).sort((a, b) => +b.createdAt - +a.createdAt),
      findFirst: async ({ where }: any) =>
        rows.filter((r) => r.email === where.email && !r.consumedAt && r.expiresAt > where.expiresAt.gt).sort((a, b) => +b.createdAt - +a.createdAt)[0] ?? null,
      updateMany: async ({ where, data }: any) => {
        rows.filter((r) => r.email === where.email && !r.consumedAt).forEach((r) => Object.assign(r, data));
      },
      create: async ({ data }: any) => {
        rows.push({ id: id++, attempts: 0, consumedAt: null, createdAt: new Date(), ...data });
      },
      update: async ({ where, data }: any) => {
        const r = rows.find((x) => x.id === where.id)!;
        if (data.attempts?.increment) r.attempts += data.attempts.increment;
        if (data.consumedAt) r.consumedAt = data.consumedAt;
      },
    },
    user: {
      findUnique: async ({ where }: any) => users.find((u) => u.email === where.email) ?? null,
      create: async ({ data }: any) => {
        const u = { id: users.length + 1, ...data };
        users.push(u);
        return u;
      },
      update: async ({ where, data }: any) => Object.assign(users.find((u) => u.id === where.id)!, data),
    },
  };
  const mail = { sendMailResult: async (o: any) => (sent.push(o), { ok: true as const }) };
  const auth = { issueSession: async (u: any) => ({ user: { id: u.id, email: u.email } }) };
  const svc = new EmailCodeService(prisma as any, mail as any, auth as any, new NodeCryptoProvider(new KeyManager({})));
  // Skip real DNS and the bot check in unit tests.
  (svc as any).assertDeliverable = async () => undefined;
  const codeOf = () => /code is (\d{6})/.exec(sent[sent.length - 1].text)![1];
  return { svc, rows, sent, users, codeOf };
}

describe('EmailCodeService', () => {
  it('signs in with the right code, creates the account, and the code works once', async () => {
    const { svc, codeOf, users } = setup();
    await svc.request('Amina@Example.com', undefined, {});
    const session = await svc.verify('amina@example.com', codeOf(), {});
    expect(session.user.email).toBe('amina@example.com');
    expect(users).toHaveLength(1);
    // Entering the emailed code proves the address, so the account becomes verified.
    expect(users[0].emailVerifiedAt).toBeInstanceOf(Date);
    await expect(svc.verify('amina@example.com', codeOf(), {})).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a wrong code and locks after 5 wrong tries even for the right code', async () => {
    const { svc, codeOf } = setup();
    await svc.request('a@example.com', undefined, {});
    const good = codeOf();
    const wrong = good === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) await expect(svc.verify('a@example.com', wrong, {})).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(svc.verify('a@example.com', good, {})).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects an expired code', async () => {
    const { svc, rows, codeOf } = setup();
    await svc.request('a@example.com', undefined, {});
    rows[0].expiresAt = new Date(Date.now() - 1000);
    await expect(svc.verify('a@example.com', codeOf(), {})).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('asking for a new code cancels the old one and enforces the resend gap and hourly cap', async () => {
    const { svc, rows, codeOf } = setup();
    await svc.request('a@example.com', undefined, {});
    const first = codeOf();
    await expect(svc.request('a@example.com', undefined, {})).rejects.toBeInstanceOf(HttpException);
    rows[0].createdAt = new Date(Date.now() - 60_000);
    await svc.request('a@example.com', undefined, {});
    const second = codeOf();
    if (first !== second) await expect(svc.verify('a@example.com', first, {})).rejects.toBeInstanceOf(UnauthorizedException);
    for (let i = 0; i < 6; i++) rows.push({ ...rows[0], id: 100 + i, createdAt: new Date(Date.now() - 40_000 - i * 1000) });
    await expect(svc.request('a@example.com', undefined, {})).rejects.toBeInstanceOf(HttpException);
  });

  it('requires the human token when a Turnstile secret is configured', async () => {
    const { svc } = setup();
    process.env.TURNSTILE_SECRET_KEY = 'secret';
    try {
      await expect(svc.assertHuman(undefined)).rejects.toThrow(/human check/i);
    } finally {
      delete process.env.TURNSTILE_SECRET_KEY;
    }
  });
});
