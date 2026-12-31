import { AuthService } from './auth.service';
import { setAuthCookies } from './auth-cookies';

const DAY = 86_400_000;
const user = { id: 1, email: 'a@localhost.test', name: 'A', status: 'ACTIVE', deletedAt: null, emailVerifiedAt: null, passwordHash: 'h' };

function setup() {
  const stored: { tokenHash: string; expiresAt: Date }[] = [];
  const prisma = {
    user: { findUnique: jest.fn().mockResolvedValue(user), update: jest.fn() },
    refreshToken: {
      create: jest.fn(({ data }) => stored.push(data)),
      findFirst: jest.fn(async () => ({ id: 1, revokedAt: null, expiresAt: new Date(Date.now() + DAY), user })),
      update: jest.fn(),
    },
  };
  let n = 0;
  const crypto = {
    verifyPassword: async () => 'current',
    randomToken: () => `token${++n}`,
    digest: (v: string) => `hash:${v}`,
    digestCandidates: (v: string) => [`hash:${v}`],
    signToken: () => 'access',
  };
  return { stored, service: new AuthService(prisma as never, crypto as never) };
}

const days = (d: Date) => Math.round((d.getTime() - Date.now()) / DAY);
const login = { email: user.email, password: 'x' };

describe('Remember me', () => {
  it('stays signed in for the full period by default and when ticked', async () => {
    const { service, stored } = setup();
    expect((await service.login(login)).remember).toBe(true);
    expect((await service.login({ ...login, remember: true })).remember).toBe(true);
    expect(stored.map((t) => days(t.expiresAt))).toEqual([7, 7]);
  });

  it('issues a one-day session when unticked, and stays that way after a refresh', async () => {
    const { service, stored } = setup();
    const first = await service.login({ ...login, remember: false });
    const next = await service.refresh(first.refreshToken);
    expect([first.remember, next.remember]).toEqual([false, false]);
    expect(stored.map((t) => days(t.expiresAt))).toEqual([1, 1]);
  });

  it('writes browser-session cookies only when not remembered', () => {
    const cookie = jest.fn();
    const tokens = { accessToken: 'a', refreshToken: 'r', accessMaxAgeMs: 1000, refreshMaxAgeMs: 2000 };
    setAuthCookies({ cookie } as never, { ...tokens, remember: false });
    expect(cookie.mock.calls.map((c) => c[2].maxAge)).toEqual([undefined, undefined]);
    cookie.mockClear();
    setAuthCookies({ cookie } as never, { ...tokens, remember: true });
    expect(cookie.mock.calls.map((c) => c[2].maxAge)).toEqual([1000, 2000]);
  });
});
