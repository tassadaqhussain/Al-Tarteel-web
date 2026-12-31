import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CRYPTO_PROVIDER, type CryptoProvider } from '../crypto/crypto-provider';
import { parseDurationMs } from './auth-cookies';
import { isAdminEmail, isAdminUser } from '../admin/admin.util';
import type {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto';

export type AuthUserView = {
  id: number;
  email: string | null;
  name: string | null;
  isAdmin: boolean;
};

/** Refresh tokens of "Remember me: off" sessions carry this prefix, so rotation keeps the choice. */
const SHORT_SESSION_PREFIX = 's.';
/** Server-side limit for those sessions, for browsers that restore session cookies after a restart. */
const SHORT_SESSION_MAX_MS = 86_400_000;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CRYPTO_PROVIDER) private readonly crypto: CryptoProvider,
  ) {}

  get accessExpiresIn(): string {
    return process.env.JWT_ACCESS_EXPIRES_IN || process.env.JWT_EXPIRES_IN || '15m';
  }

  get refreshExpiresIn(): string {
    return process.env.JWT_REFRESH_EXPIRES_IN || '7d';
  }

  get accessMaxAgeMs(): number {
    return parseDurationMs(this.accessExpiresIn, 15 * 60_000);
  }

  get refreshMaxAgeMs(): number {
    return parseDurationMs(this.refreshExpiresIn, 7 * 86_400_000);
  }

  private assertPasswordMatch(password: string, confirm: string) {
    if (password !== confirm) {
      throw new BadRequestException('Passwords do not match');
    }
  }

  private toView(user: { id: number; email: string | null; name: string | null; isAdmin?: boolean }): AuthUserView {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      isAdmin: Boolean(user.isAdmin) || isAdminEmail(user.email),
    };
  }

  private signAccessToken(user: { id: number; email: string | null }) {
    return this.crypto.signToken({ sub: user.id, email: user.email }, this.accessExpiresIn);
  }

  private async issueRefreshToken(
    userId: number,
    meta: { userAgent?: string; ip?: string } | undefined,
    remember: boolean,
  ): Promise<string> {
    const raw = `${remember ? '' : SHORT_SESSION_PREFIX}${this.crypto.randomToken(48)}`;
    const tokenHash = this.crypto.digest(raw);
    const lifetime = remember ? this.refreshMaxAgeMs : Math.min(this.refreshMaxAgeMs, SHORT_SESSION_MAX_MS);
    const expiresAt = new Date(Date.now() + lifetime);
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
        userAgent: meta?.userAgent?.slice(0, 500),
        ip: meta?.ip?.slice(0, 64),
      },
    });
    return raw;
  }

  async issueSession(
    user: { id: number; email: string | null; name: string | null },
    meta?: { userAgent?: string; ip?: string },
    remember = true,
  ) {
    const current = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: { status: true, deletedAt: true, emailVerifiedAt: true },
    });
    if (!current || current.deletedAt || current.status === 'SUSPENDED' || current.status === 'BLOCKED') {
      throw new UnauthorizedException(
        current?.status === 'SUSPENDED' ? 'This account is suspended. Please contact support.' : 'This account cannot sign in.',
      );
    }
    await this.prisma.user.update({ where: { id: user.id }, data: { lastActiveAt: new Date() } });
    const accessToken = this.signAccessToken(user);
    const refreshToken = await this.issueRefreshToken(user.id, meta, remember);
    return {
      user: this.toView(user),
      accessToken,
      refreshToken,
      accessMaxAgeMs: this.accessMaxAgeMs,
      refreshMaxAgeMs: this.refreshMaxAgeMs,
      remember,
    };
  }

  async register(dto: RegisterDto, meta?: { userAgent?: string; ip?: string }) {
    this.assertPasswordMatch(dto.password, dto.confirmPassword);
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing?.passwordHash) {
      throw new ConflictException('Unable to create account with that email');
    }

    const passwordHash = await this.crypto.hashPassword(dto.password);
    const user =
      existing && !existing.passwordHash
        ? await this.prisma.user.update({
            where: { id: existing.id },
            data: { name: dto.name.trim(), passwordHash },
          })
        : await this.prisma.user.create({
            data: {
              email,
              name: dto.name.trim(),
              passwordHash,
            },
          });

    return this.issueSession(user, meta);
  }

  async login(dto: LoginDto, meta?: { userAgent?: string; ip?: string }) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user?.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const match = await this.crypto.verifyPassword(dto.password, user.passwordHash);
    if (!match) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (match === 'legacy') {
      const passwordHash = await this.crypto.hashPassword(dto.password);
      await this.prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    }

    return this.issueSession(user, meta, dto.remember ?? true);
  }

  async refresh(rawRefresh: string | undefined, meta?: { userAgent?: string; ip?: string }) {
    if (!rawRefresh) throw new UnauthorizedException('Not authenticated');
    const stored = await this.prisma.refreshToken.findFirst({
      where: { tokenHash: { in: this.crypto.digestCandidates(rawRefresh) } },
      include: { user: true },
    });
    if (!stored || stored.revokedAt || stored.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Session expired');
    }

    // Rotate: revoke old, issue new
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.issueSession(stored.user, meta, !rawRefresh.startsWith(SHORT_SESSION_PREFIX));
  }

  async logout(rawRefresh: string | undefined) {
    if (!rawRefresh) return { ok: true as const };
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: { in: this.crypto.digestCandidates(rawRefresh) }, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true as const };
  }

  async me(userId: number): Promise<AuthUserView> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, isAdmin: true, role: true },
    });
    if (!user) throw new UnauthorizedException();
    return this.toView({ ...user, isAdmin: user.isAdmin || user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' });
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    // Always generic — do not reveal account existence
    const generic = {
      ok: true as const,
      message: 'If an account exists for that email, a reset link has been sent.',
    };
    if (!user?.passwordHash) return generic;

    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    const raw = this.crypto.randomToken(32);
    const tokenHash = this.crypto.digest(raw);
    const expiresAt = new Date(Date.now() + 60 * 60_000); // 1 hour
    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    const origin = (process.env.FRONTEND_URL || 'http://localhost:3010').replace(/\/$/, '');
    const resetUrl = `${origin}/reset-password?token=${raw}`;

    // Email transport optional — never log the raw token in production logs at info level
    if (process.env.SMTP_URL || process.env.SMTP_HOST) {
      this.logger.warn(
        `Password reset requested for userId=${user.id} (configure SMTP delivery if not yet wired)`,
      );
      // Delivery wiring can be added when SMTP credentials exist; link not returned to client.
      void resetUrl;
    } else if (process.env.NODE_ENV !== 'production') {
      this.logger.debug(`DEV password reset link for ${email}: ${resetUrl}`);
    }

    return generic;
  }

  async resetPassword(dto: ResetPasswordDto) {
    this.assertPasswordMatch(dto.password, dto.confirmPassword);
    const stored = await this.prisma.passwordResetToken.findFirst({
      where: { tokenHash: { in: this.crypto.digestCandidates(dto.token) } },
    });
    if (!stored || stored.usedAt || stored.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await this.crypto.hashPassword(dto.password);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: stored.userId },
        // The link was delivered to the account's address, which confirms it; invited accounts become Active.
        data: { passwordHash, emailVerifiedAt: new Date() },
      }),
      this.prisma.user.updateMany({ where: { id: stored.userId, status: 'PENDING' }, data: { status: 'ACTIVE', statusChangedAt: new Date() } }),
      this.prisma.passwordResetToken.update({
        where: { id: stored.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return { ok: true as const };
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.passwordHash) throw new UnauthorizedException();

    const match = await this.crypto.verifyPassword(dto.currentPassword, user.passwordHash);
    if (!match) throw new UnauthorizedException('Current password is incorrect');

    const passwordHash = await this.crypto.hashPassword(dto.newPassword);
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
      this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return { ok: true as const };
  }
}
