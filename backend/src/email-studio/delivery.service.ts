import { createHmac, timingSafeEqual } from 'node:crypto';
import { BadRequestException, Injectable, Logger, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import type { EmailMessage, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { decodeEntities } from './content/sanitize';
import { EmailDesign } from './content/design';
import { Branding, personalize, renderEmail } from './content/render';
import type { VariableValues } from './content/variables';
import { AudienceService, eligibility, normalizeEmail } from './audience.service';
import { EmailSettingsService, StudioSettings } from './settings.service';

/** Everything needed to render one message, frozen when it was queued. */
export type MessageContent = {
  subject: string;
  preheader: string;
  language: string;
  kind: 'marketing' | 'transactional';
  design: EmailDesign;
  branding: Branding;
  senderName: string;
  senderEmail: string;
  replyTo: string;
};

type Payload = { values: VariableValues; content?: MessageContent };

const STALE_LOCK_MS = 10 * 60_000;

/** Delays of 1, 4, 16, 64 … minutes, capped at six hours. */
export const backoffMs = (attempts: number) => Math.min(6 * 3_600_000, 60_000 * 4 ** Math.max(0, attempts - 1));

export function classifyFailure(code?: number, command?: string): 'bounce' | 'permanent' | 'transient' {
  // Only a rejected recipient is a bounce; login and sender errors are about our account.
  if (command === 'RCPT TO' && code && code >= 550 && code < 560) return 'bounce';
  if (code === 535 || code === 530 || command === 'AUTH' || command === 'AUTH PLAIN') return 'transient';
  return code && code >= 500 ? 'permanent' : 'transient';
}

export function parseAddress(value: string | null | undefined): { name: string; address: string } {
  const match = /^\s*"?([^"<]*)"?\s*<([^<>]+)>\s*$/.exec(value ?? '');
  return match ? { name: match[1].trim(), address: match[2].trim() } : { name: '', address: (value ?? '').trim() };
}

@Injectable()
export class DeliveryService {
  private readonly log = new Logger(DeliveryService.name);
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly settings: EmailSettingsService,
    private readonly audience: AudienceService,
  ) {}

  /** Sends due messages within the configured rate limits. Safe to call at any time. */
  async processQueue(now = new Date()): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    try {
      await this.releaseStale(now);
      let processed = 0;
      if (await this.mail.isConfigured()) {
        const settings = await this.settings.get();
        const { batchSize, ratePerMinute, dailyLimit } = settings.delivery;
        const [lastMinute, lastDay] = await Promise.all([
          this.prisma.emailMessage.count({ where: { lockedAt: { gte: new Date(now.getTime() - 60_000) } } }),
          this.prisma.emailMessage.count({ where: { lockedAt: { gte: new Date(now.getTime() - 86_400_000) } } }),
        ]);
        const allowance = Math.min(batchSize, ratePerMinute - lastMinute, dailyLimit - lastDay);
        if (allowance > 0) {
          const due = await this.prisma.emailMessage.findMany({
            where: { status: 'queued', nextAttemptAt: { lte: now } },
            orderBy: { id: 'asc' },
            take: allowance,
            select: { id: true },
          });
          for (const { id } of due) {
            if (await this.sendQueued(id, settings)) processed += 1;
          }
        }
      }
      await this.finishCampaigns();
      return processed;
    } finally {
      this.running = false;
    }
  }

  /** A message left "sending" by a crash may already be out, so it is not resent on its own. */
  private async releaseStale(now: Date) {
    await this.prisma.emailMessage.updateMany({
      where: { status: 'sending', lockedAt: { lt: new Date(now.getTime() - STALE_LOCK_MS) } },
      data: { status: 'failed', lastError: 'Interrupted before the server confirmed it. Not resent automatically.' },
    });
  }

  private async sendQueued(id: number, settings: StudioSettings): Promise<boolean> {
    // Claiming through the status change keeps two workers from sending the same message.
    const claim = await this.prisma.emailMessage.updateMany({
      where: { id, status: 'queued' },
      data: { status: 'sending', lockedAt: new Date(), attempts: { increment: 1 } },
    });
    if (claim.count !== 1) return false;
    const message = await this.prisma.emailMessage.findUniqueOrThrow({ where: { id } });
    try {
      await this.deliver(message, settings);
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      this.log.error(`Message #${id} could not be prepared: ${error}`);
      await this.prisma.emailMessage.update({ where: { id }, data: { status: 'failed', lastError: error.slice(0, 500) } });
    }
    return true;
  }

  private async content(message: EmailMessage): Promise<MessageContent> {
    const payload = message.payload as unknown as Payload;
    if (payload.content) return payload.content;
    const c = await this.prisma.emailCampaign.findUnique({ where: { id: message.campaignId ?? 0 } });
    if (!c) throw new Error('The campaign for this message no longer exists.');
    return {
      subject: c.subject,
      preheader: c.preheader,
      language: c.language,
      kind: message.kind as 'marketing' | 'transactional',
      design: c.design as unknown as EmailDesign,
      branding: c.branding as unknown as Branding,
      senderName: c.senderName,
      senderEmail: c.senderEmail,
      replyTo: c.replyTo,
    };
  }

  /** Renders for exactly one recipient and hands it to the provider. */
  async deliver(message: EmailMessage, settings: StudioSettings): Promise<{ ok: boolean; error?: string }> {
    if (message.kind !== 'test') {
      const person = (await this.audience.lookup([message.email])).get(message.email)!;
      const check = eligibility(person, message.kind, false);
      if (check !== 'eligible') {
        await this.prisma.emailMessage.update({ where: { id: message.id }, data: { status: 'suppressed', lastError: `Skipped: ${check}` } });
        return { ok: false, error: check };
      }
    }

    const content = await this.content(message);
    const { values } = message.payload as unknown as Payload;
    const links = this.settings.unsubscribeLinks(message.email, message.id);
    const rendered = personalize(renderEmail(content), values, links);
    const html = message.kind === 'test' ? rendered.html : this.track(rendered.html, message.id, links, settings);

    const from = await this.sender(content, settings);
    const marketing = content.kind === 'marketing';
    const result = await this.mail.sendMailResult({
      to: message.email,
      subject: message.kind === 'test' ? `[Test] ${rendered.subject}` : rendered.subject,
      text: rendered.text,
      html,
      from,
      replyTo: content.replyTo || settings.sender.replyTo || undefined,
      headers: {
        'X-QuranPilot-Message': String(message.id),
        ...(marketing
          ? { 'List-Unsubscribe': `<${links.unsubscribe}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
          : {}),
      },
    });

    const provider = (await this.mail.getPublicSettings()).provider;
    if (result.ok) {
      await this.prisma.emailMessage.update({
        where: { id: message.id },
        data: { status: 'accepted', sentAt: new Date(), provider, providerId: result.messageId?.slice(0, 255), lastError: null },
      });
      await this.settings.recordDelivery(true);
      return { ok: true };
    }

    const failure = classifyFailure(result.code, result.command);
    const retry = failure === 'transient' && message.kind !== 'test' && message.attempts < settings.delivery.maxAttempts;
    await this.prisma.emailMessage.update({
      where: { id: message.id },
      data: {
        status: failure === 'bounce' ? 'bounced' : retry ? 'queued' : 'failed',
        provider,
        lastError: result.error.slice(0, 500),
        nextAttemptAt: retry ? new Date(Date.now() + backoffMs(message.attempts)) : undefined,
      },
    });
    if (failure === 'bounce') await this.audience.suppress(message.email, 'bounced', 'smtp');
    else await this.settings.recordDelivery(false, result.error);
    return { ok: false, error: result.error };
  }

  private async sender(content: MessageContent, settings: StudioSettings) {
    const configured = await this.mail.configuredSenders();
    const fallback = parseAddress(configured.from || configured.user);
    const address = content.senderEmail || settings.sender.email || fallback.address;
    const name = content.senderName || settings.sender.name || fallback.name;
    return address.includes('@') ? { name: name.replace(/[\r\n]+/g, ' '), address } : undefined;
  }

  /** Optional open pixel and click redirects. Both are off unless enabled in Settings. */
  private track(html: string, messageId: number, links: { unsubscribe: string; preferences: string }, settings: StudioSettings) {
    let out = html;
    const base = this.settings.publicApiBase();
    if (settings.tracking.clicks) {
      out = out.replace(/<a([^>]*?)href="(https?:\/\/[^"]+)"/g, (whole, before: string, href: string) => {
        const url = decodeEntities(href);
        if (url === links.unsubscribe || url === links.preferences) return whole;
        return `<a${before}href="${base}/email/click?token=${this.settings.token({ t: 'c', m: messageId, u: url })}"`;
      });
    }
    if (settings.tracking.opens) {
      const pixel = `<img src="${base}/email/open?token=${this.settings.token({ t: 'o', m: messageId })}" width="1" height="1" alt="" style="border:0"/>`;
      out = out.replace('</body>', `${pixel}</body>`);
    }
    return out;
  }

  /** Moves campaigns to their final status once nothing is left to send. */
  async finishCampaigns() {
    const active = await this.prisma.emailCampaign.findMany({ where: { status: { in: ['queued', 'sending'] } }, select: { id: true, status: true } });
    for (const campaign of active) {
      const counts = await this.counts(campaign.id);
      const pending = (counts.queued ?? 0) + (counts.sending ?? 0);
      const good = (counts.accepted ?? 0) + (counts.delivered ?? 0);
      const bad = (counts.failed ?? 0) + (counts.bounced ?? 0);
      let status = campaign.status;
      if (pending) {
        if (good + bad + (counts.sending ?? 0) > 0) status = 'sending';
      } else {
        status = bad === 0 ? 'completed' : good === 0 ? 'failed' : 'partially_failed';
      }
      if (status !== campaign.status) {
        await this.prisma.emailCampaign.updateMany({
          where: { id: campaign.id, status: campaign.status },
          data: { status, completedAt: pending ? null : new Date() },
        });
      }
    }
  }

  async counts(campaignId: number): Promise<Record<string, number>> {
    const rows = await this.prisma.emailMessage.groupBy({
      by: ['status'],
      where: { campaignId, kind: { not: 'test' } },
      _count: true,
    });
    return Object.fromEntries(rows.map((r) => [r.status, r._count]));
  }

  async retry(where: Prisma.EmailMessageWhereInput): Promise<number> {
    // Only failed messages: accepted ones are never sent twice, bounced addresses stay blocked.
    const scope: Prisma.EmailMessageWhereInput = { AND: [where, { status: 'failed', kind: { not: 'test' } }] };
    const rows = await this.prisma.emailMessage.findMany({ where: scope, select: { id: true, campaignId: true } });
    if (!rows.length) return 0;
    const result = await this.prisma.emailMessage.updateMany({
      where: { id: { in: rows.map((r) => r.id) }, status: 'failed' },
      data: { status: 'queued', attempts: 0, nextAttemptAt: new Date(), lockedAt: null },
    });
    const campaigns = [...new Set(rows.map((r) => r.campaignId).filter((id): id is number => id != null))];
    await this.prisma.emailCampaign.updateMany({
      where: { id: { in: campaigns }, status: { in: ['completed', 'failed', 'partially_failed'] } },
      data: { status: 'sending', completedAt: null },
    });
    return result.count;
  }

  // ——— Events coming back from recipients and providers ———

  async recordEvent(messageId: number, type: 'open' | 'click' | 'unsubscribe') {
    const field = type === 'open' ? 'openedAt' : type === 'click' ? 'clickedAt' : 'unsubscribedAt';
    await this.prisma.emailMessage.updateMany({ where: { id: messageId, [field]: null }, data: { [field]: new Date() } });
  }

  /** Signed provider webhook: HMAC-SHA256 of "<timestamp>.<raw body>" with EMAIL_WEBHOOK_SECRET. */
  verifyWebhook(rawBody: Buffer | undefined, signature = '', timestamp = '') {
    const secret = process.env.EMAIL_WEBHOOK_SECRET;
    if (!secret) throw new ServiceUnavailableException('Delivery webhooks are not configured.');
    const age = Math.abs(Date.now() / 1000 - Number(timestamp));
    if (!rawBody || !Number.isFinite(age) || age > 300) throw new UnauthorizedException('Stale or unsigned webhook.');
    const expected = Buffer.from(`sha256=${createHmac('sha256', secret).update(`${timestamp}.`).update(rawBody).digest('hex')}`);
    const given = Buffer.from(signature);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new UnauthorizedException('Bad signature.');
  }

  async applyWebhook(events: unknown) {
    if (!Array.isArray(events) || events.length > 500) throw new BadRequestException('Expected up to 500 events.');
    let applied = 0;
    for (const event of events as { type?: string; messageId?: string | number; email?: string }[]) {
      if (!['delivered', 'bounced', 'complaint'].includes(event.type ?? '')) continue;
      const id = String(event.messageId ?? '');
      const message = await this.prisma.emailMessage.findFirst({
        where: /^\d+$/.test(id) ? { id: Number(id) } : { providerId: id || '-' },
      });
      const email = message?.email ?? (event.email ? normalizeEmail(event.email) : '');
      if (event.type === 'delivered') {
        if (!message) continue;
        await this.prisma.emailMessage.updateMany({
          where: { id: message.id, status: 'accepted' },
          data: { status: 'delivered', deliveredAt: new Date() },
        });
      } else {
        if (!email) continue;
        if (message && event.type === 'bounced') {
          await this.prisma.emailMessage.update({ where: { id: message.id }, data: { status: 'bounced' } });
        }
        await this.audience.suppress(email, event.type === 'bounced' ? 'bounced' : 'complaint', 'webhook');
      }
      applied += 1;
    }
    return { applied };
  }

  async message(id: number) {
    const row = await this.prisma.emailMessage.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Message not found');
    return row;
  }

  /** The content exactly as this recipient got it (frozen branding and values). */
  async renderedMessage(id: number) {
    const row = await this.message(id);
    const content = await this.content(row);
    const { values } = row.payload as unknown as Payload;
    return personalize(renderEmail(content), values, {
      unsubscribe: 'https://quranpilot.com/unsubscribe-preview',
      preferences: 'https://quranpilot.com/preferences-preview',
    });
  }
}
