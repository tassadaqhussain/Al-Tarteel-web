import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { fmt, iso, toPaging, type ContentQuery, type ModuleResult, type Paging } from './admin-content.service';

/** Feedback category stored by the public feedback form for each admin page. */
const FEEDBACK_PAGES: Record<string, { category: string; label: string }> = {
  'feature-requests': { category: 'idea', label: 'Feature requests' },
  'bug-reports': { category: 'bug', label: 'Bug reports' },
  'translation-corrections': { category: 'translation', label: 'Translation corrections' },
  'contact-messages': { category: 'other', label: 'Contact messages' },
};

const snippet = (s: string, max = 240) => (s.length > max ? `${s.slice(0, max).trimEnd()}…` : s);

/** Read-only campaign and feedback views for the admin "Marketing" and "Community" pages. */
@Injectable()
export class AdminCommunityService {
  constructor(private readonly prisma: PrismaService) {}

  static readonly RESOURCES = ['campaign-dashboard', 'in-app-announcements', ...Object.keys(FEEDBACK_PAGES)] as const;

  async get(resource: string, query: ContentQuery): Promise<ModuleResult> {
    const p = toPaging(query);
    const out =
      resource === 'campaign-dashboard'
        ? await this.campaigns(p)
        : resource === 'in-app-announcements'
          ? await this.announcements(p)
          : FEEDBACK_PAGES[resource]
            ? await this.feedback(p, FEEDBACK_PAGES[resource])
            : null;
    if (!out) throw new NotFoundException(`Unknown admin community resource "${resource}"`);
    return { ...out, page: p.page, pageSize: p.pageSize };
  }

  private async campaigns(p: Paging): Promise<Omit<ModuleResult, 'page' | 'pageSize'>> {
    const where: Prisma.CampaignWhereInput = p.q ? { OR: [{ name: { contains: p.q, mode: 'insensitive' } }, { headline: { contains: p.q, mode: 'insensitive' } }] } : {};
    const [total, rows, byStatus] = await Promise.all([
      this.prisma.campaign.count({ where }),
      this.prisma.campaign.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: p.skip,
        take: p.pageSize,
        include: { channels: { select: { channel: true, enabled: true } } },
      }),
      this.prisma.campaign.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    const count = (s: string) => byStatus.find((g) => g.status === s)?._count._all ?? 0;
    return {
      columns: [
        { key: 'name', label: 'Campaign' },
        { key: 'status', label: 'Status', kind: 'status' },
        { key: 'channels', label: 'Channels on', kind: 'number', align: 'right' },
        { key: 'startsAt', label: 'Starts', kind: 'date' },
        { key: 'endsAt', label: 'Ends', kind: 'date' },
        { key: 'updatedAt', label: 'Updated', kind: 'date' },
      ],
      rows: rows.map((c) => ({
        name: c.name,
        status: c.status,
        channels: c.channels.filter((x) => x.enabled).length,
        startsAt: iso(c.startsAt),
        endsAt: iso(c.endsAt),
        updatedAt: iso(c.updatedAt),
      })),
      total,
      summary: [
        { label: 'Live', value: fmt(count('live')) },
        { label: 'Draft', value: fmt(count('draft')) },
        { label: 'Paused', value: fmt(count('paused')) },
      ],
      note: 'Impressions and clicks are not tracked, so no performance figures are shown. Create and edit campaigns under All Campaigns.',
    };
  }

  private async announcements(p: Paging): Promise<Omit<ModuleResult, 'page' | 'pageSize'>> {
    const where: Prisma.CampaignChannelWhereInput = {
      channel: { startsWith: 'in_app' },
      ...(p.q ? { campaign: { OR: [{ name: { contains: p.q, mode: 'insensitive' } }, { headline: { contains: p.q, mode: 'insensitive' } }] } } : {}),
    };
    const [total, rows, live] = await Promise.all([
      this.prisma.campaignChannel.count({ where }),
      this.prisma.campaignChannel.findMany({
        where,
        orderBy: [{ updatedAt: 'desc' }],
        skip: p.skip,
        take: p.pageSize,
        include: { campaign: { select: { name: true, headline: true, status: true, startsAt: true, endsAt: true } } },
      }),
      this.prisma.campaignChannel.count({ where: { channel: { startsWith: 'in_app' }, enabled: true, campaign: { status: 'live' } } }),
    ]);
    return {
      columns: [
        { key: 'campaign', label: 'Campaign' },
        { key: 'headline', label: 'Headline' },
        { key: 'placement', label: 'Placement' },
        { key: 'status', label: 'Status', kind: 'status' },
        { key: 'publishedAt', label: 'Published', kind: 'date' },
        { key: 'endsAt', label: 'Ends', kind: 'date' },
      ],
      rows: rows.map((r) => ({
        campaign: r.campaign.name,
        headline: r.campaign.headline,
        placement: r.channel.replace(/^in_app_/, '').replace(/_/g, ' '),
        status: !r.enabled ? 'off' : r.campaign.status,
        publishedAt: iso(r.publishedAt),
        endsAt: iso(r.campaign.endsAt),
      })),
      total,
      summary: [
        { label: 'In-app placements', value: fmt(total) },
        { label: 'Showing now', value: fmt(live) },
      ],
      note: 'One row per campaign and in-app placement (global, home, reader, tajweed, hifz, plans).',
    };
  }

  private async feedback(p: Paging, def: { category: string; label: string }): Promise<Omit<ModuleResult, 'page' | 'pageSize'>> {
    const where: Prisma.FeedbackWhereInput = {
      category: def.category,
      ...(p.q ? { message: { contains: p.q, mode: 'insensitive' } } : {}),
    };
    const [total, rows, all] = await Promise.all([
      this.prisma.feedback.count({ where }),
      this.prisma.feedback.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: p.skip,
        take: p.pageSize,
        select: { createdAt: true, rating: true, message: true, pageUrl: true },
      }),
      this.prisma.feedback.count({ where: { category: def.category } }),
    ]);
    return {
      columns: [
        { key: 'at', label: 'Received', kind: 'date' },
        { key: 'message', label: 'Message' },
        { key: 'rating', label: 'Rating', kind: 'number', align: 'right' },
        { key: 'page', label: 'Page' },
      ],
      rows: rows.map((r) => ({ at: iso(r.createdAt), message: snippet(r.message), rating: r.rating, page: r.pageUrl })),
      total,
      summary: [{ label: def.label, value: fmt(all) }],
      note: 'Names and email addresses are not shown here. Open All Feedback to read and manage full messages.',
    };
  }
}
