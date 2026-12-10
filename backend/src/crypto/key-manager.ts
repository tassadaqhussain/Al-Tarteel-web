/**
 * Key and algorithm configuration. Everything is chosen by environment variables
 * so keys and algorithms can be rotated without touching business logic.
 * See docs/CRYPTO.md.
 */
import { hkdfSync } from 'node:crypto';

export type TokenAlg = 'HS256' | 'HS384' | 'HS512';
export type HashAlg = 'sha256' | 'sha384';
export type SealAlg = 'aes-256-gcm';

const TOKEN_ALGS: readonly TokenAlg[] = ['HS256', 'HS384', 'HS512'];
const HASH_ALGS: readonly HashAlg[] = ['sha256', 'sha384'];
const SEAL_ALGS: readonly SealAlg[] = ['aes-256-gcm'];

/** Fallback for local development only; refused in production. */
const DEV_SECRET = 'default-secret-change-me';
const PLACEHOLDER = /change[-_]?me|change-in-production|your-super-secret|default-secret/i;

export interface Key<T = string> {
  kid: string;
  secret: T;
}

type Env = Record<string, string | undefined>;

function pick<T extends string>(env: Env, name: string, allowed: readonly T[], fallback: T): T {
  const value = env[name]?.trim();
  if (!value) return fallback;
  if (!(allowed as readonly string[]).includes(value)) {
    throw new Error(`${name}=${value} is not supported (use one of: ${allowed.join(', ')})`);
  }
  return value as T;
}

/** "kid:secret,kid2:secret2" */
function parseKeyList(raw: string | undefined, name: string): Key[] {
  return (raw ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const at = entry.indexOf(':');
      if (at < 1 || at === entry.length - 1) throw new Error(`${name} entries must look like "kid:secret"`);
      return { kid: entry.slice(0, at), secret: entry.slice(at + 1) };
    });
}

function decodeDataKey(value: string, name: string): Buffer {
  const key = /^[0-9a-f]{64}$/i.test(value) ? Buffer.from(value, 'hex') : Buffer.from(value, 'base64');
  if (key.length !== 32) throw new Error(`${name} must be 32 random bytes (openssl rand -base64 32)`);
  return key;
}

export class KeyManager {
  readonly tokenAlg: TokenAlg;
  readonly acceptedTokenAlgs: TokenAlg[];
  readonly hashAlg: HashAlg;
  readonly sealAlg: SealAlg;
  readonly warnings: string[] = [];

  private readonly tokenKeys = new Map<string, string>();
  private readonly currentTokenKid: string;
  /** Tokens issued before key ids existed carry no "kid"; they belong to this key. */
  private readonly legacyTokenKid: string;
  private readonly dataKeys = new Map<string, Buffer>();
  private readonly currentDataKid: string | null = null;

  constructor(private readonly env: Env = process.env) {
    const production = env.NODE_ENV === 'production' && env.ALLOW_INSECURE_DEV_SECRETS !== '1';
    const secret = env.JWT_SECRET || DEV_SECRET;
    if (production) {
      if (!env.JWT_SECRET || PLACEHOLDER.test(env.JWT_SECRET)) {
        throw new Error('JWT_SECRET is missing or a published placeholder. Set a random value (openssl rand -hex 32).');
      }
      if (env.JWT_SECRET.length < 32) this.warnings.push('JWT_SECRET is shorter than 32 characters; rotate it (docs/CRYPTO.md).');
    }

    this.tokenAlg = pick(env, 'CRYPTO_JWT_ALG', TOKEN_ALGS, 'HS256');
    this.acceptedTokenAlgs = [...TOKEN_ALGS];
    this.hashAlg = pick(env, 'CRYPTO_HASH_ALG', HASH_ALGS, 'sha256');
    this.sealAlg = pick(env, 'CRYPTO_SEAL_ALG', SEAL_ALGS, 'aes-256-gcm');

    this.currentTokenKid = env.JWT_KEY_ID?.trim() || 'k1';
    this.legacyTokenKid = env.JWT_LEGACY_KEY_ID?.trim() || 'k1';
    for (const key of parseKeyList(env.JWT_PREVIOUS_KEYS, 'JWT_PREVIOUS_KEYS')) this.tokenKeys.set(key.kid, key.secret);
    this.tokenKeys.set(this.currentTokenKid, secret);

    for (const key of parseKeyList(env.DATA_ENCRYPTION_PREVIOUS_KEYS, 'DATA_ENCRYPTION_PREVIOUS_KEYS')) {
      this.dataKeys.set(key.kid, decodeDataKey(key.secret, 'DATA_ENCRYPTION_PREVIOUS_KEYS'));
    }
    if (env.DATA_ENCRYPTION_KEY) {
      this.currentDataKid = env.DATA_ENCRYPTION_KEY_ID?.trim() || 'd1';
      this.dataKeys.set(this.currentDataKid, decodeDataKey(env.DATA_ENCRYPTION_KEY, 'DATA_ENCRYPTION_KEY'));
    }
  }

  signingKey(): Key {
    return { kid: this.currentTokenKid, secret: this.tokenKeys.get(this.currentTokenKid)! };
  }

  verificationKey(kid: string | undefined): string | null {
    return this.tokenKeys.get(kid ?? this.legacyTokenKid) ?? null;
  }

  /** Separate key per purpose; an explicit env value wins over derivation from JWT_SECRET. */
  purposeKey(purpose: 'email-code' | 'analytics'): string {
    const explicit = purpose === 'email-code' ? this.env.EMAIL_CODE_SECRET : this.env.ANALYTICS_SALT;
    if (explicit) return explicit;
    return Buffer.from(hkdfSync('sha256', this.signingKey().secret, '', `quranpilot:${purpose}`, 32)).toString('hex');
  }

  /** Keys for unsubscribe and tracking links: newest first, old ones keep sent links working. */
  linkKeys(): string[] {
    if (this.env.EMAIL_LINK_SECRET) return [this.env.EMAIL_LINK_SECRET];
    const secrets = [this.signingKey().secret, ...this.tokenKeys.values()];
    return [...new Set(secrets)].map((secret) =>
      Buffer.from(hkdfSync('sha256', secret, '', 'quranpilot:email-link', 32)).toString('hex'),
    );
  }

  /** The key that codes were MACed with before purpose keys existed. */
  preSplitSecret(): string {
    return this.env.JWT_SECRET || DEV_SECRET;
  }

  /** Pepper of the pre-bcrypt password hashes. Must keep its old value when JWT_SECRET rotates. */
  legacyPasswordPepper(): string {
    return this.env.LEGACY_PASSWORD_PEPPER || this.env.JWT_SECRET || 'salt';
  }

  encryptionKey(): Key<Buffer> | null {
    return this.currentDataKid ? { kid: this.currentDataKid, secret: this.dataKeys.get(this.currentDataKid)! } : null;
  }

  decryptionKey(kid: string): Buffer | null {
    return this.dataKeys.get(kid) ?? null;
  }
}
