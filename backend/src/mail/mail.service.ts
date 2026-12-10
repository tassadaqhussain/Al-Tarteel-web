import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Transporter } from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service';
import { CRYPTO_PROVIDER, type CryptoProvider } from '../crypto/crypto-provider';
import {
  createTransporter,
  envMailConfig,
  notifyAddress,
  OutgoingMail,
  ResolvedMailConfig,
  sendWithTransporter,
  SendResult,
} from './mail.util';
import { UpsertMailSettingsDto } from './dto/upsert-mail-settings.dto';

export type PublicMailSettings = {
  configured: boolean;
  source: 'database' | 'env' | null;
  host: string;
  port: number;
  secure: boolean;
  username: string;
  fromAddress: string;
  notifyEmail: string;
  passwordSet: boolean;
  provider: string;
};

/** Binds the ciphertext to this column. */
const SMTP_SECRET = 'mail_settings.password';

@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);
  private cachedConfig: ResolvedMailConfig | null | undefined;
  private cachedTransport: Transporter | null | undefined;

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CRYPTO_PROVIDER) private readonly crypto: CryptoProvider,
  ) {}

  /** Encrypts a password saved before encryption was on, or under a rotated key. */
  async onModuleInit() {
    try {
      const row = await this.readRow();
      if (!row?.password || !this.crypto.needsReseal(row.password)) return;
      const password = this.crypto.seal(this.crypto.open(row.password, SMTP_SECRET), SMTP_SECRET);
      await this.prisma.mailSetting.update({ where: { id: 1 }, data: { password } });
      this.log.log('Stored SMTP password encrypted');
    } catch (err) {
      this.log.warn(`Could not encrypt the stored SMTP password: ${err instanceof Error ? err.message : err}`);
    }
  }

  invalidate() {
    this.cachedConfig = undefined;
    this.cachedTransport = undefined;
  }

  async isConfigured(): Promise<boolean> {
    return (await this.resolveConfig()) != null;
  }

  async getPublicSettings(): Promise<PublicMailSettings> {
    const row = await this.readRow();
    const env = envMailConfig();
    const resolved = await this.resolveConfig();

    if (row) {
      return {
        configured: resolved != null,
        source: resolved?.source ?? 'database',
        host: row.host,
        port: row.port,
        secure: row.secure,
        username: row.username,
        fromAddress: row.fromAddress ?? '',
        notifyEmail: row.notifyEmail ?? '',
        passwordSet: Boolean(row.password),
        provider: row.provider ?? 'custom',
      };
    }

    if (env) {
      return {
        configured: true,
        source: 'env',
        host: env.host,
        port: env.port,
        secure: env.secure,
        username: env.user,
        fromAddress: env.from ?? '',
        notifyEmail: env.notifyEmail ?? '',
        passwordSet: Boolean(env.pass || env.smtpUrl),
        provider: 'custom',
      };
    }

    return {
      configured: false,
      source: null,
      host: '',
      port: 587,
      secure: false,
      username: '',
      fromAddress: '',
      notifyEmail: '',
      passwordSet: false,
      provider: 'custom',
    };
  }

  async upsertSettings(dto: UpsertMailSettingsDto): Promise<PublicMailSettings> {
    const host = dto.host.trim();
    const username = dto.username.trim();
    const incomingPass = dto.password?.trim() ?? '';
    const existing = await this.readRow();
    // A stored password is only ever reused against the server it was saved for.
    if (!incomingPass && existing && (existing.host !== host || existing.username !== username)) {
      throw new BadRequestException('Enter the password again when changing the host or username.');
    }
    const password = incomingPass
      ? this.crypto.seal(incomingPass, SMTP_SECRET)
      : existing?.password || '';

    if (!host || !username || !password) {
      throw new BadRequestException('Host, username, and password are required.');
    }

    const port = dto.port ?? 587;
    const secure = dto.secure ?? port === 465;

    try {
      await this.prisma.mailSetting.upsert({
        where: { id: 1 },
        create: {
          id: 1,
          host,
          port,
          secure,
          username,
          password,
          provider: dto.provider ?? 'custom',
          fromAddress: dto.fromAddress?.trim() || null,
          notifyEmail: dto.notifyEmail?.trim() || null,
        },
        update: {
          host,
          port,
          secure,
          username,
          password,
          provider: dto.provider ?? 'custom',
          fromAddress: dto.fromAddress?.trim() || null,
          notifyEmail: dto.notifyEmail?.trim() || null,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2021') {
        throw new BadRequestException('Mail settings table is missing. Run the database migration.');
      }
      throw err;
    }

    this.invalidate();
    this.log.log(`SMTP settings saved (host=${host} port=${port})`);
    return this.getPublicSettings();
  }

  async sendMail(opts: OutgoingMail): Promise<boolean> {
    const result = await this.sendMailResult(opts);
    return result.ok;
  }

  async sendMailResult(opts: OutgoingMail): Promise<SendResult> {
    const config = await this.resolveConfig();
    const transport = await this.getTransporter();
    if (!config || !transport) {
      this.log.warn('SMTP not configured — email skipped');
      return { ok: false, error: 'SMTP is not configured. Save settings in Admin → Email Studio → Settings.' };
    }
    return sendWithTransporter(transport, config, opts);
  }

  /** Opens a connection and authenticates without sending anything. */
  async verifyConnection(): Promise<{ ok: true } | { ok: false; error: string }> {
    const transport = await this.getTransporter();
    if (!transport) return { ok: false, error: 'SMTP is not configured.' };
    try {
      await transport.verify();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  /** Addresses the configured account already sends as. */
  async configuredSenders(): Promise<{ from: string | null; user: string | null }> {
    const config = await this.resolveConfig();
    return { from: config?.from ?? null, user: config?.user || null };
  }

  async feedbackNotifyAddress(): Promise<string | null> {
    const config = await this.resolveConfig();
    if (!config) return null;
    return notifyAddress(config);
  }

  private async getTransporter(): Promise<Transporter | null> {
    if (this.cachedTransport !== undefined) return this.cachedTransport;
    const config = await this.resolveConfig();
    if (!config) {
      this.cachedTransport = null;
      return null;
    }
    try {
      this.cachedTransport = createTransporter(config);
    } catch (err) {
      this.log.warn(`SMTP transporter init failed: ${err instanceof Error ? err.message : err}`);
      this.cachedTransport = null;
    }
    return this.cachedTransport;
  }

  private async resolveConfig(): Promise<ResolvedMailConfig | null> {
    if (this.cachedConfig !== undefined) return this.cachedConfig;
    const row = await this.readRow();
    const password = row?.password ? this.openPassword(row.password) : '';
    if (row?.host && row.username && password) {
      this.cachedConfig = {
        host: row.host,
        port: row.port,
        secure: row.secure || row.port === 465,
        user: row.username,
        pass: password,
        from: row.fromAddress,
        notifyEmail: row.notifyEmail,
        smtpUrl: null,
        source: 'database',
      };
      return this.cachedConfig;
    }
    this.cachedConfig = envMailConfig();
    return this.cachedConfig;
  }

  private openPassword(stored: string): string {
    try {
      return this.crypto.open(stored, SMTP_SECRET);
    } catch (err) {
      this.log.error(`Cannot decrypt the stored SMTP password: ${err instanceof Error ? err.message : err}`);
      return '';
    }
  }

  private async readRow() {
    try {
      return await this.prisma.mailSetting.findUnique({ where: { id: 1 } });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2021') {
        return null;
      }
      throw err;
    }
  }
}
