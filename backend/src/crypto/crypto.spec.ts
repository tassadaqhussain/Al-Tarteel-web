import { JwtService } from '@nestjs/jwt';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { createTransporter, secureSmtpUrl } from '../mail/mail.util';
import { NodeCryptoProvider } from './crypto-provider';
import { KeyManager } from './key-manager';

const SECRET = 'a'.repeat(64);
const NEW_SECRET = 'b'.repeat(64);
const provider = (env: Record<string, string> = {}) => new NodeCryptoProvider(new KeyManager({ JWT_SECRET: SECRET, ...env }));
const header = (token: string) => JSON.parse(Buffer.from(token.split('.')[0], 'base64url').toString());

describe('production secrets', () => {
  it.each(['', 'default-secret-change-me', 'change-me-in-production', 'change-me-to-a-long-random-string', 'your-super-secret-jwt-key-change-in-production'])(
    'refuses "%s"',
    (JWT_SECRET) => expect(() => new KeyManager({ NODE_ENV: 'production', JWT_SECRET })).toThrow(/JWT_SECRET/),
  );

  it('accepts a real secret, warns on a short one, and keeps the local-stack escape hatch', () => {
    expect(new KeyManager({ NODE_ENV: 'production', JWT_SECRET: SECRET }).warnings).toHaveLength(0);
    expect(new KeyManager({ NODE_ENV: 'production', JWT_SECRET: 'short-but-private' }).warnings).toHaveLength(1);
    expect(() => new KeyManager({ NODE_ENV: 'production', ALLOW_INSECURE_DEV_SECRETS: '1' })).not.toThrow();
  });

  it('rejects an unsupported algorithm name', () => {
    expect(() => new KeyManager({ CRYPTO_JWT_ALG: 'none' })).toThrow(/CRYPTO_JWT_ALG/);
  });
});

describe('tokens', () => {
  // Exactly what the API issued before this change: HS256, no key id.
  const legacy = new JwtService().sign({ sub: 7 }, { secret: SECRET, expiresIn: '5m' });

  it('defaults to HS256 and verifies old tokens', () => {
    expect(header(provider().signToken({ sub: 7 }, '5m'))).toMatchObject({ alg: 'HS256', kid: 'k1' });
    expect(provider().verifyToken<{ sub: number }>(legacy).sub).toBe(7);
  });

  it('switches to HS384 by configuration while HS256 tokens stay valid', () => {
    const next = provider({ CRYPTO_JWT_ALG: 'HS384' });
    const token = next.signToken({ sub: 7 }, '5m');
    expect(header(token).alg).toBe('HS384');
    expect(next.verifyToken<{ sub: number }>(token).sub).toBe(7);
    expect(next.verifyToken<{ sub: number }>(legacy).sub).toBe(7);
    // Rollback: a server still signing HS256 accepts them too.
    expect(provider().verifyToken<{ sub: number }>(token).sub).toBe(7);
  });

  it('rotates keys by kid, then retires the old key', () => {
    const old = provider().signToken({ sub: 7 }, '5m');
    const rotated = provider({ JWT_SECRET: NEW_SECRET, JWT_KEY_ID: 'k2', JWT_PREVIOUS_KEYS: `k1:${SECRET}` });
    expect(header(rotated.signToken({ sub: 7 }, '5m')).kid).toBe('k2');
    expect(rotated.verifyToken<{ sub: number }>(old).sub).toBe(7);
    expect(rotated.verifyToken<{ sub: number }>(legacy).sub).toBe(7);

    const retired = provider({ JWT_SECRET: NEW_SECRET, JWT_KEY_ID: 'k2' });
    expect(() => retired.verifyToken(old)).toThrow();
    expect(() => retired.verifyToken(legacy)).toThrow();
  });

  it('rejects unsigned and tampered tokens', () => {
    const none = `${Buffer.from('{"alg":"none"}').toString('base64url')}.${Buffer.from('{"sub":1}').toString('base64url')}.`;
    expect(() => provider().verifyToken(none)).toThrow();
    expect(() => provider().verifyToken(`${legacy.slice(0, -2)}xx`)).toThrow();
  });
});

describe('stored hashes', () => {
  const sha256 = createHash('sha256').update('tok').digest('hex');

  it('keeps the old format by default and finds both after switching', () => {
    expect(provider().digest('tok')).toBe(sha256);
    const next = provider({ CRYPTO_HASH_ALG: 'sha384' });
    expect(next.digest('tok')).toMatch(/^sha384\$[0-9a-f]{96}$/);
    expect(next.digest('tok').length).toBeLessThanOrEqual(128); // token_hash column
    expect(next.digestCandidates('tok')).toEqual([sha256, next.digest('tok')]);
  });

  it('verifies sign-in codes made before and after the key split', () => {
    const before = createHmac('sha256', SECRET).update('a@b.test:123456').digest('hex');
    const next = provider({ CRYPTO_HASH_ALG: 'sha384' });
    expect(next.mac('a@b.test:123456')).not.toBe(before);
    expect(next.verifyMac('a@b.test:123456', before)).toBe(true);
    expect(next.verifyMac('a@b.test:123456', next.mac('a@b.test:123456'))).toBe(true);
    expect(next.verifyMac('a@b.test:000000', before)).toBe(false);
  });

  it('keeps old password hashes working through a secret rotation when the pepper is kept', async () => {
    const stored = createHash('sha256').update(`hunter22${SECRET}`).digest('hex');
    await expect(provider().verifyPassword('hunter22', stored)).resolves.toBe('legacy');
    await expect(provider({ JWT_SECRET: NEW_SECRET, LEGACY_PASSWORD_PEPPER: SECRET }).verifyPassword('hunter22', stored)).resolves.toBe('legacy');
    await expect(provider().verifyPassword('wrong', stored)).resolves.toBeNull();
    await expect(provider().verifyPassword('hunter22', await provider().hashPassword('hunter22'))).resolves.toBe('current');
  });
});

describe('secrets at rest', () => {
  const d1 = randomBytes(32).toString('base64');
  const d2 = randomBytes(32).toString('base64');
  const secret = 'p'.repeat(500); // longest password the admin form accepts

  it('leaves plaintext alone when no key is configured', () => {
    expect(provider().seal(secret, 'c')).toBe(secret);
    expect(provider().needsReseal(secret)).toBe(false);
  });

  it('round-trips, reads old plaintext, and does not fit the old VARCHAR(500)', () => {
    const p = provider({ DATA_ENCRYPTION_KEY: d1 });
    const sealed = p.seal(secret, 'c');
    expect(sealed.startsWith('enc:v1:aes-256-gcm:d1:')).toBe(true);
    expect(sealed.length).toBeGreaterThan(500);
    expect(p.open(sealed, 'c')).toBe(secret);
    expect(p.open('plain-old-password', 'c')).toBe('plain-old-password');
    expect(p.needsReseal('plain-old-password')).toBe(true);
  });

  it('rotates the data key and rejects the wrong context or a tampered value', () => {
    const sealed = provider({ DATA_ENCRYPTION_KEY: d1 }).seal('pw', 'c');
    const rotated = provider({ DATA_ENCRYPTION_KEY: d2, DATA_ENCRYPTION_KEY_ID: 'd2', DATA_ENCRYPTION_PREVIOUS_KEYS: `d1:${d1}` });
    expect(rotated.open(sealed, 'c')).toBe('pw');
    expect(rotated.needsReseal(sealed)).toBe(true);
    expect(() => rotated.open(sealed, 'other')).toThrow();
    expect(() => rotated.open(`${sealed.slice(0, -4)}AAAA`, 'c')).toThrow();
    expect(() => provider().open(sealed, 'c')).toThrow(/DATA_ENCRYPTION_KEY/);
  });
});

describe('SMTP transport', () => {
  const options = (host: string, secure = false) =>
    createTransporter({ host, port: 587, secure, user: 'u', pass: 'p', smtpUrl: null } as any).options as any;

  it('requires STARTTLS on plain ports, except to this machine', () => {
    expect(options('smtp.example.test').requireTLS).toBe(true);
    expect(options('localhost').requireTLS).toBe(false);
    expect((createTransporter({ smtpUrl: 'smtp://u:p%40ss@smtp.example.test:587' } as any).options as any)).toMatchObject({
      requireTLS: true,
      auth: { user: 'u', pass: 'p@ss' },
    });
    expect(secureSmtpUrl('smtps://u:p@smtp.example.test')).not.toContain('requireTLS');
  });
});
