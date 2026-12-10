/**
 * The one place the API performs cryptography. Business code asks for an
 * operation ("sign this token", "seal this secret"); the algorithm and key come
 * from KeyManager.
 */
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { KeyManager, type HashAlg, type SealAlg, type TokenAlg } from './key-manager';

export const CRYPTO_PROVIDER = Symbol('CRYPTO_PROVIDER');

export interface CryptoProvider {
  signToken(payload: Record<string, unknown>, expiresIn: string): string;
  verifyToken<T extends object>(token: string): T;
  /** For libraries that verify tokens themselves (passport-jwt). */
  acceptedTokenAlgorithms(): TokenAlg[];
  tokenVerification(token: string): { secret: string; algorithms: TokenAlg[] };

  randomToken(bytes: number): string;
  randomDigits(length: number): string;

  /** Hash of a high-entropy token for storage, in the configured format. */
  digest(value: string): string;
  /** Every stored format a token may be saved under. */
  digestCandidates(value: string): string[];

  /** MAC of a low-entropy sign-in code. */
  mac(value: string): string;
  verifyMac(value: string, stored: string): boolean;

  /** Signature for links that arrive back from an email (unsubscribe, tracking). */
  signLink(value: string): string;
  verifyLink(value: string, signature: string): boolean;

  /** Stable, non-reversible visitor id. */
  pseudonym(value: string): string;

  hashPassword(password: string): Promise<string>;
  verifyPassword(password: string, stored: string): Promise<'current' | 'legacy' | null>;

  /** Authenticated encryption for secrets at rest. Returns the input if no key is configured. */
  seal(plaintext: string, context: string): string;
  open(stored: string, context: string): string;
  needsReseal(stored: string): boolean;
}

const BCRYPT_ROUNDS = 12;
const SEALED_PREFIX = 'enc:v1:';
const HASH_ALGS: HashAlg[] = ['sha256', 'sha384'];

/** sha256 keeps the original bare-hex format; other algorithms are tagged. */
const encodeHash = (alg: HashAlg, hex: string) => (alg === 'sha256' ? hex : `${alg}$${hex}`);

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export class NodeCryptoProvider implements CryptoProvider {
  private readonly jwt = new JwtService();

  constructor(private readonly keys: KeyManager = new KeyManager()) {}

  signToken(payload: Record<string, unknown>, expiresIn: string): string {
    const { kid, secret } = this.keys.signingKey();
    return this.jwt.sign(payload, {
      secret,
      keyid: kid,
      algorithm: this.keys.tokenAlg,
      expiresIn: expiresIn as JwtSignOptions['expiresIn'],
    });
  }

  acceptedTokenAlgorithms(): TokenAlg[] {
    return this.keys.acceptedTokenAlgs;
  }

  tokenVerification(token: string) {
    const decoded = this.jwt.decode(token, { complete: true }) as { header?: { kid?: string } } | null;
    if (!decoded?.header) throw new Error('Malformed token');
    const secret = this.keys.verificationKey(decoded.header.kid);
    if (!secret) throw new Error('Unknown token key id');
    return { secret, algorithms: this.keys.acceptedTokenAlgs };
  }

  verifyToken<T extends object>(token: string): T {
    return this.jwt.verify<T>(token, this.tokenVerification(token));
  }

  randomToken(bytes: number): string {
    return randomBytes(bytes).toString('base64url');
  }

  randomDigits(length: number): string {
    return String(randomInt(0, 10 ** length)).padStart(length, '0');
  }

  private hashWith(alg: HashAlg, value: string): string {
    return encodeHash(alg, createHash(alg).update(value).digest('hex'));
  }

  digest(value: string): string {
    return this.hashWith(this.keys.hashAlg, value);
  }

  digestCandidates(value: string): string[] {
    return HASH_ALGS.map((alg) => this.hashWith(alg, value));
  }

  private macWith(alg: HashAlg, key: string, value: string): string {
    return encodeHash(alg, createHmac(alg, key).update(value).digest('hex'));
  }

  mac(value: string): string {
    return this.macWith(this.keys.hashAlg, this.keys.purposeKey('email-code'), value);
  }

  verifyMac(value: string, stored: string): boolean {
    const candidates = HASH_ALGS.map((alg) => this.macWith(alg, this.keys.purposeKey('email-code'), value));
    // Codes sent just before the upgrade (they expire within minutes).
    candidates.push(this.macWith('sha256', this.keys.preSplitSecret(), value));
    return candidates.some((candidate) => safeEqual(candidate, stored));
  }

  signLink(value: string): string {
    return createHmac('sha256', this.keys.linkKeys()[0]).update(value).digest('base64url');
  }

  verifyLink(value: string, signature: string): boolean {
    return this.keys
      .linkKeys()
      .some((key) => safeEqual(createHmac('sha256', key).update(value).digest('base64url'), signature));
  }

  pseudonym(value: string): string {
    // Not a secrecy control, and the column and daily de-duplication depend on this shape.
    return createHash('sha256').update(`${this.keys.purposeKey('analytics')}|${value}`).digest('hex').slice(0, 40);
  }

  hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  async verifyPassword(password: string, stored: string): Promise<'current' | 'legacy' | null> {
    if (/^\$2[aby]\$/.test(stored)) return (await bcrypt.compare(password, stored)) ? 'current' : null;
    const legacy = createHash('sha256').update(password + this.keys.legacyPasswordPepper()).digest('hex');
    return safeEqual(legacy, stored) ? 'legacy' : null;
  }

  seal(plaintext: string, context: string): string {
    const key = this.keys.encryptionKey();
    if (!key) return plaintext;
    const alg: SealAlg = this.keys.sealAlg;
    const iv = randomBytes(12);
    const cipher = createCipheriv(alg, key.secret, iv, { authTagLength: 16 });
    cipher.setAAD(Buffer.from(context));
    const body = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const parts = [iv, cipher.getAuthTag(), body].map((part) => part.toString('base64'));
    return `${SEALED_PREFIX}${alg}:${key.kid}:${parts.join(':')}`;
  }

  open(stored: string, context: string): string {
    if (!stored.startsWith(SEALED_PREFIX)) return stored;
    const [alg, kid, iv, tag, body] = stored.slice(SEALED_PREFIX.length).split(':');
    if (alg !== 'aes-256-gcm') throw new Error(`Unsupported encryption algorithm "${alg}"`);
    const key = this.keys.decryptionKey(kid);
    if (!key) throw new Error(`No encryption key for id "${kid}"; check DATA_ENCRYPTION_KEY`);
    const decipher = createDecipheriv(alg, key, Buffer.from(iv, 'base64'), { authTagLength: 16 });
    decipher.setAAD(Buffer.from(context));
    decipher.setAuthTag(Buffer.from(tag, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(body, 'base64')), decipher.final()]).toString('utf8');
  }

  needsReseal(stored: string): boolean {
    const key = this.keys.encryptionKey();
    if (!key) return false;
    return !stored.startsWith(`${SEALED_PREFIX}${this.keys.sealAlg}:${key.kid}:`);
  }
}
