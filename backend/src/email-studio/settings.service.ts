import { Inject, Injectable, Logger } from '@nestjs/common';
import { CRYPTO_PROVIDER, type CryptoProvider } from '../crypto/crypto-provider';
import { isAdminEmail } from '../admin/admin.util';
import { PrismaService } from '../prisma/prisma.service';
import { publicSiteOrigin } from '../mail/user-email.template';
import { Branding, DEFAULT_BRANDING } from './content/render';

export type StudioSettings = {
  branding: Branding;
  sender: { name: string; email: string; replyTo: string; allowed: string[] };
  delivery: {
    requireConsent: boolean;
    ratePerMinute: number;
    batchSize: number;
    maxAttempts: number;
    dailyLimit: number;
    maxRecipients: number;
  };
  tracking: { opens: boolean; clicks: boolean };
  domain: { dkimSelector: string };
  status: { lastSuccessAt: string | null; lastError: string | null; lastErrorAt: string | null; lastVerifiedAt: string | null };
  /** Starter templates already created once, so a deleted one stays deleted. */
  seeded: string[];
};

const DEFAULTS: StudioSettings = {
  branding: DEFAULT_BRANDING,
  sender: { name: 'QuranPilot', email: '', replyTo: '', allowed: [] },
  delivery: { requireConsent: false, ratePerMinute: 30, batchSize: 10, maxAttempts: 4, dailyLimit: 450, maxRecipients: 2000 },
  tracking: { opens: false, clicks: false },
  domain: { dkimSelector: '' },
  status: { lastSuccessAt: null, lastError: null, lastErrorAt: null, lastVerifiedAt: null },
  seeded: [],
};

export type Actor = { email?: string | null; isAdmin?: boolean };

@Injectable()
export class EmailSettingsService {
  private readonly log = new Logger(EmailSettingsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CRYPTO_PROVIDER) private readonly crypto: CryptoProvider,
  ) {}

  async get(): Promise<StudioSettings> {
    const row = await this.prisma.emailStudioSetting.findUnique({ where: { id: 1 } });
    const data = (row?.data ?? {}) as Partial<StudioSettings>;
    return {
      branding: { ...DEFAULTS.branding, ...data.branding },
      sender: { ...DEFAULTS.sender, ...data.sender },
      delivery: { ...DEFAULTS.delivery, ...data.delivery },
      tracking: { ...DEFAULTS.tracking, ...data.tracking },
      domain: { ...DEFAULTS.domain, ...data.domain },
      status: { ...DEFAULTS.status, ...data.status },
      seeded: data.seeded ?? [],
    };
  }

  async save<K extends keyof StudioSettings>(key: K, value: StudioSettings[K]): Promise<StudioSettings> {
    const next = { ...(await this.get()), [key]: value };
    await this.prisma.emailStudioSetting.upsert({
      where: { id: 1 },
      create: { id: 1, data: next as object },
      update: { data: next as object },
    });
    return next;
  }

  async recordDelivery(ok: boolean, error?: string) {
    const { status } = await this.get();
    const now = new Date().toISOString();
    await this.save('status', ok ? { ...status, lastSuccessAt: now } : { ...status, lastError: (error ?? 'Send failed').slice(0, 300), lastErrorAt: now });
  }

  /** Custom HTML is limited to administrators the server operator listed (ADMIN_EMAIL / ADMIN_EMAILS). */
  canUseCustomHtml(actor?: Actor): boolean {
    return isAdminEmail(actor?.email);
  }

  async audit(actor: Actor | undefined, action: string, target?: string | number, detail?: object) {
    try {
      await this.prisma.emailAuditLog.create({
        data: { actor: actor?.email ?? 'system', action, target: target?.toString().slice(0, 200), detail },
      });
    } catch (err) {
      this.log.warn(`Audit log failed for ${action}: ${err instanceof Error ? err.message : err}`);
    }
  }

  publicApiBase(): string {
    const configured = process.env.PUBLIC_API_URL?.replace(/\/$/, '');
    return configured || `${publicSiteOrigin()}/api/v1`;
  }

  /** `<payload>.<signature>`; the payload is readable but cannot be altered. */
  token(payload: Record<string, string | number>): string {
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return `${body}.${this.crypto.signLink(body)}`;
  }

  readToken(token: string, type: string): Record<string, any> | null {
    const [body, signature] = String(token ?? '').split('.');
    if (!body || !signature || body.length > 4000 || !this.crypto.verifyLink(body, signature)) return null;
    try {
      const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
      return data?.t === type ? data : null;
    } catch {
      return null;
    }
  }

  unsubscribeLinks(email: string, messageId?: number) {
    const token = this.token({ t: 'u', e: email, ...(messageId ? { m: messageId } : {}) });
    return {
      unsubscribe: `${this.publicApiBase()}/email/unsubscribe?token=${token}`,
      preferences: `${this.publicApiBase()}/email/preferences?token=${token}`,
    };
  }
}
