import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { AudienceService, eligibility } from './audience.service';
import { EmailCampaignsService } from './campaigns.service';
import { DeliveryService } from './delivery.service';
import { EmailSettingsService } from './settings.service';

export type Range = { from: Date; to: Date };

export function parseRange(from?: string, to?: string): Range {
  const end = to ? new Date(`${to}T23:59:59.999Z`) : new Date();
  const start = from ? new Date(`${from}T00:00:00.000Z`) : new Date(end.getTime() - 29 * 86_400_000);
  const valid = !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && start <= end;
  if (!valid) return parseRange();
  return { from: new Date(Math.max(start.getTime(), end.getTime() - 366 * 86_400_000)), to: end };
}

type Row = {
  status: string;
  createdAt: Date;
  openedAt: Date | null;
  clickedAt: Date | null;
  unsubscribedAt: Date | null;
};

/** Rates are null (shown as "not available") when nothing could have measured them. */
export function totals(rows: Row[], tracking: { opens: boolean; clicks: boolean }) {
  const count = (...statuses: string[]) => rows.filter((r) => statuses.includes(r.status)).length;
  const accepted = count('accepted', 'delivered');
  const delivered = count('delivered');
  const bounced = count('bounced');
  const failed = count('failed');
  const opened = rows.filter((r) => r.openedAt).length;
  const clicked = rows.filter((r) => r.clickedAt).length;
  const unsubscribed = rows.filter((r) => r.unsubscribedAt).length;
  const sent = accepted + bounced + failed;
  const rate = (n: number, d: number) => (d ? n / d : null);
  return {
    sent,
    accepted,
    delivered,
    bounced,
    failed,
    queued: count('queued', 'sending'),
    suppressed: count('suppressed'),
    opened,
    clicked,
    unsubscribed,
    acceptanceRate: rate(accepted, sent),
    // Only a provider webhook can confirm delivery.
    deliveryRate: delivered ? rate(delivered, sent) : null,
    openRate: tracking.opens || opened ? rate(opened, accepted) : null,
    clickRate: tracking.clicks || clicked ? rate(clicked, accepted) : null,
    unsubscribeRate: rate(unsubscribed, accepted),
  };
}

const SELECT = {
  status: true,
  createdAt: true,
  openedAt: true,
  clickedAt: true,
  unsubscribedAt: true,
  campaignId: true,
} as const;

@Injectable()
export class EmailReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly audience: AudienceService,
    private readonly campaigns: EmailCampaignsService,
    private readonly delivery: DeliveryService,
    private readonly settings: EmailSettingsService,
  ) {}

  private rows(range: Range) {
    return this.prisma.emailMessage.findMany({
      where: { kind: { not: 'test' }, createdAt: { gte: range.from, lte: range.to } },
      select: SELECT,
    });
  }

  async overview(range: Range) {
    const settings = await this.settings.get();
    const [people, templates, rows, recent, provider] = await Promise.all([
      this.audience.people(),
      this.prisma.mailTemplate.count(),
      this.rows(range),
      this.campaigns.list({ limit: 8 }),
      this.mail.getPublicSettings(),
    ]);
    const eligible = people.filter((p) => eligibility(p, 'marketing', settings.delivery.requireConsent) === 'eligible').length;
    return {
      registeredUsers: people.length,
      eligibleRecipients: eligible,
      requireConsent: settings.delivery.requireConsent,
      templates,
      totals: totals(rows, settings.tracking),
      recent,
      smtp: {
        configured: provider.configured,
        source: provider.source,
        provider: provider.provider,
        ...settings.status,
      },
    };
  }

  async analytics(range: Range) {
    const { tracking } = await this.settings.get();
    const rows = await this.rows(range);
    const days = new Map<string, Row[]>();
    for (let t = range.from.getTime(); t <= range.to.getTime(); t += 86_400_000) {
      days.set(new Date(t).toISOString().slice(0, 10), []);
    }
    for (const row of rows) days.get(row.createdAt.toISOString().slice(0, 10))?.push(row);
    const ids = [...new Set(rows.map((r) => r.campaignId).filter((id): id is number => id != null))];
    const names = await this.prisma.emailCampaign.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, subject: true } });
    return {
      from: range.from,
      to: range.to,
      tracking,
      webhooks: Boolean(process.env.EMAIL_WEBHOOK_SECRET),
      totals: totals(rows, tracking),
      trend: [...days].map(([day, list]) => {
        const t = totals(list, tracking);
        return { day, accepted: t.accepted, failed: t.failed + t.bounced, opened: t.opened, clicked: t.clicked };
      }),
      campaigns: names.map((c) => ({ ...c, ...totals(rows.filter((r) => r.campaignId === c.id), tracking) })),
    };
  }

  async history(params: {
    q?: string;
    status?: string;
    provider?: string;
    campaignId?: number;
    from?: string;
    to?: string;
    page?: number;
  }) {
    const range = params.from || params.to ? parseRange(params.from, params.to) : null;
    const q = params.q?.trim();
    let named: number[] = [];
    if (q) {
      named = (await this.prisma.emailCampaign.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, select: { id: true } })).map((c) => c.id);
    }
    const where: Prisma.EmailMessageWhereInput = {
      ...(params.status ? { status: params.status } : {}),
      ...(params.provider ? { provider: params.provider } : {}),
      ...(params.campaignId ? { campaignId: params.campaignId } : {}),
      ...(range ? { createdAt: { gte: range.from, lte: range.to } } : {}),
      ...(q
        ? { OR: [{ email: { contains: q.toLowerCase() } }, { subject: { contains: q, mode: 'insensitive' } }, { campaignId: { in: named } }] }
        : {}),
    };
    const page = Math.max(1, params.page ?? 1);
    const [items, total, campaigns, providers] = await Promise.all([
      this.prisma.emailMessage.findMany({ where, orderBy: { id: 'desc' }, skip: (page - 1) * 25, take: 25, omit: { payload: true } }),
      this.prisma.emailMessage.count({ where }),
      this.prisma.emailCampaign.findMany({ where: { status: { not: 'draft' } }, orderBy: { createdAt: 'desc' }, take: 200, select: { id: true, name: true } }),
      this.prisma.emailMessage.findMany({ where: { provider: { not: null } }, distinct: ['provider'], select: { provider: true } }),
    ]);
    const automationNames = await this.prisma.emailAutomation.findMany({ select: { id: true, key: true } });
    return {
      items: items.map((m) => ({
        ...m,
        campaignName:
          campaigns.find((c) => c.id === m.campaignId)?.name ??
          (m.automationId ? `Automation: ${automationNames.find((a) => a.id === m.automationId)?.key.replace(/_/g, ' ') ?? ''}` : null),
      })),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / 25)),
      campaigns,
      providers: providers.map((p) => p.provider),
    };
  }

  async messageDetail(id: number) {
    const { payload: _payload, ...message } = await this.delivery.message(id);
    const campaign = message.campaignId
      ? await this.prisma.emailCampaign.findUnique({ where: { id: message.campaignId }, select: { id: true, name: true } })
      : null;
    const preview = await this.delivery.renderedMessage(id).catch(() => null);
    return { ...message, campaign, previewHtml: preview?.html ?? null };
  }
}
