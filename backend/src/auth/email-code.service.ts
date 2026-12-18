import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { promises as dns } from 'dns';
import { PrismaService } from '../prisma/prisma.service';
import { CRYPTO_PROVIDER, type CryptoProvider } from '../crypto/crypto-provider';
import { MailService } from '../mail/mail.service';
import { AuthService } from './auth.service';

const CODE_TTL_MS = 10 * 60_000;
const MAX_ATTEMPTS = 5;
/** At most this many codes per address per hour. */
const MAX_CODES_PER_HOUR = 5;
const RESEND_GAP_MS = 30_000;

type Meta = { userAgent?: string; ip?: string };

/**
 * Passwordless sign-in: check the address, confirm the visitor is human, email a 6-digit code,
 * and sign the user in when they type it back. Codes are single use, expire in 10 minutes, are
 * stored only as an HMAC, and lock after 5 wrong tries.
 */
@Injectable()
export class EmailCodeService {
  private readonly logger = new Logger(EmailCodeService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly auth: AuthService,
    @Inject(CRYPTO_PROVIDER) private readonly crypto: CryptoProvider,
  ) {}

  /** The address must look right AND its domain must be able to receive mail. */
  async assertDeliverable(email: string): Promise<void> {
    const domain = email.split('@')[1];
    if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
      throw new BadRequestException('That email address does not look right. Please check it and try again.');
    }
    try {
      const mx = await Promise.race([
        dns.resolveMx(domain),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 3000)),
      ]);
      if (mx.length > 0) return;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === 'ENOTFOUND' || code === 'ENODATA') {
        // No MX record: mail can still be delivered to the domain's A record (RFC 5321).
        try {
          const a = await dns.resolve4(domain);
          if (a.length > 0) return;
        } catch {
          /* fall through */
        }
        throw new BadRequestException('We could not find a mail server for that email domain. Please check the spelling.');
      }
      // Timeouts and resolver hiccups must not lock real people out.
      this.logger.warn(`MX lookup inconclusive for a domain (${code ?? 'unknown'}); allowing`);
      return;
    }
    throw new BadRequestException('We could not find a mail server for that email domain. Please check the spelling.');
  }

  /**
   * Human verification (Cloudflare Turnstile). Enforced whenever TURNSTILE_SECRET_KEY is set;
   * without a key the check is skipped so local development works.
   */
  async assertHuman(token: string | undefined, ip?: string): Promise<void> {
    const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
    if (!secret) {
      if (process.env.NODE_ENV === 'production') {
        this.logger.warn('TURNSTILE_SECRET_KEY is not set: human verification is disabled');
      }
      return;
    }
    if (!token) throw new BadRequestException('Please complete the human check first.');
    try {
      const body = new URLSearchParams({ secret, response: token });
      if (ip) body.set('remoteip', ip);
      const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body,
        signal: AbortSignal.timeout(5000),
      });
      const json = (await res.json()) as { success?: boolean };
      if (json.success) return;
    } catch (err) {
      this.logger.warn(`Turnstile verification failed to run: ${err instanceof Error ? err.message : err}`);
      throw new HttpException('We could not run the human check. Please try again.', HttpStatus.SERVICE_UNAVAILABLE);
    }
    throw new BadRequestException('The human check did not pass. Please try again.');
  }

  async request(emailRaw: string, humanToken: string | undefined, meta: Meta) {
    const email = emailRaw.trim().toLowerCase();
    await this.assertHuman(humanToken, meta.ip);
    await this.assertDeliverable(email);

    const now = Date.now();
    const recent = await this.prisma.emailLoginCode.findMany({
      where: { email, createdAt: { gt: new Date(now - 60 * 60_000) } },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });
    if (recent.length >= MAX_CODES_PER_HOUR) {
      throw new HttpException('Too many codes requested. Please wait a little while and try again.', HttpStatus.TOO_MANY_REQUESTS);
    }
    if (recent[0] && now - recent[0].createdAt.getTime() < RESEND_GAP_MS) {
      throw new HttpException('A code was just sent. Give it a few seconds to arrive before asking for another.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const code = this.crypto.randomDigits(6);
    await this.prisma.emailLoginCode.updateMany({
      where: { email, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    await this.prisma.emailLoginCode.create({
      data: {
        email,
        codeHash: this.crypto.mac(`${email}:${code}`),
        expiresAt: new Date(now + CODE_TTL_MS),
        ip: meta.ip?.slice(0, 64),
      },
    });

    const sent = await this.mail.sendMailResult({
      to: email,
      subject: `Your QuranPilot sign-in code: ${code}`,
      text:
        `Assalamu alaikum,\n\nYour QuranPilot sign-in code is ${code}.\n` +
        `It works for 10 minutes and can be used once. If you did not ask for it, you can ignore this email.\n\nQuranPilot`,
      html:
        `<p>Assalamu alaikum,</p><p>Your QuranPilot sign-in code is</p>` +
        `<p style="font-size:28px;font-weight:700;letter-spacing:6px;margin:8px 0">${code}</p>` +
        `<p>It works for 10 minutes and can be used once. If you did not ask for it, you can ignore this email.</p><p>QuranPilot</p>`,
    });
    if (!sent.ok) {
      if (process.env.NODE_ENV !== 'production') {
        this.logger.debug(`DEV sign-in code for ${email}: ${code} (mail not sent: ${sent.error})`);
      } else {
        this.logger.error(`Sign-in code mail failed: ${sent.error}`);
        throw new HttpException('We could not send the email right now. Please try again in a minute.', HttpStatus.SERVICE_UNAVAILABLE);
      }
    }
    return { ok: true as const, expiresInSeconds: CODE_TTL_MS / 1000 };
  }

  async verify(emailRaw: string, code: string, meta: Meta) {
    const email = emailRaw.trim().toLowerCase();
    const row = await this.prisma.emailLoginCode.findFirst({
      where: { email, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    const bad = new UnauthorizedException('That code is not right, or it has expired. Please check it or ask for a new one.');
    if (!row || row.attempts >= MAX_ATTEMPTS) throw bad;

    if (!this.crypto.verifyMac(`${email}:${code}`, row.codeHash)) {
      await this.prisma.emailLoginCode.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } });
      throw bad;
    }

    await this.prisma.emailLoginCode.update({ where: { id: row.id }, data: { consumedAt: new Date() } });
    // Confirming the code proves the address belongs to this person; create the account on first use.
    const user =
      (await this.prisma.user.findUnique({ where: { email } })) ??
      (await this.prisma.user.create({ data: { email, name: email.split('@')[0].slice(0, 100) } }));
    const confirmed = { emailVerifiedAt: new Date(), ...(user.status === 'PENDING' ? { status: 'ACTIVE' as const, statusChangedAt: new Date() } : {}) };
    if (!user.emailVerifiedAt || user.status === 'PENDING') {
      await this.prisma.user.update({ where: { id: user.id }, data: confirmed });
    }
    return this.auth.issueSession(user, meta);
  }
}
