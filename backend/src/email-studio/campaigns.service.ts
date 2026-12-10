import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { EmailCampaign, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { escapeHtml, publicSiteOrigin } from '../mail/user-email.template';
import { designProblems, designStrings, EmailDesign, emptyDesign } from './content/design';
import { usedVariables } from './content/variables';
import { AudienceService, AudienceSpec, EMAIL_RE, normalizeEmail, Person, valuesFor } from './audience.service';
import { EmailContentService, kindOf } from './content.service';
import { DeliveryService, MessageContent, parseAddress } from './delivery.service';
import { Actor, EmailSettingsService } from './settings.service';

export type CampaignInput = Partial<{
  name: string;
  subject: string;
  preheader: string;
  category: string;
  language: string;
  senderName: string;
  senderEmail: string;
  replyTo: string;
  templateId: number | null;
  design: unknown;
  audience: AudienceSpec;
}>;

const oneLine = (v: string, max: number) => v.replace(/[\r\n]+/g, ' ').trim().slice(0, max);

function addressField(value: string, label: string): string {
  const v = oneLine(value, 254).toLowerCase();
  if (v && !EMAIL_RE.test(v)) throw new BadRequestException(`${label} is not a valid email address.`);
  return v;
}

@Injectable()
export class EmailCampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly settings: EmailSettingsService,
    private readonly audience: AudienceService,
    private readonly content: EmailContentService,
    private readonly delivery: DeliveryService,
  ) {}

  private async find(id: number): Promise<EmailCampaign> {
    const row = await this.prisma.emailCampaign.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Email campaign not found');
    return row;
  }

  private async stats(ids: number[]) {
    const base = { campaignId: { in: ids }, kind: { not: 'test' } };
    const [byStatus, opened, clicked] = await Promise.all([
      this.prisma.emailMessage.groupBy({ by: ['campaignId', 'status'], where: base, _count: true }),
      this.prisma.emailMessage.groupBy({ by: ['campaignId'], where: { ...base, openedAt: { not: null } }, _count: true }),
      this.prisma.emailMessage.groupBy({ by: ['campaignId'], where: { ...base, clickedAt: { not: null } }, _count: true }),
    ]);
    return (id: number) => {
      const counts: Record<string, number> = {};
      for (const r of byStatus) if (r.campaignId === id) counts[r.status] = r._count;
      return {
        counts,
        opened: opened.find((r) => r.campaignId === id)?._count ?? 0,
        clicked: clicked.find((r) => r.campaignId === id)?._count ?? 0,
      };
    };
  }

  async list(params: { status?: string; q?: string; from?: Date; to?: Date; limit?: number }) {
    const rows = await this.prisma.emailCampaign.findMany({
      where: {
        ...(params.status ? { status: params.status } : {}),
        ...(params.q ? { OR: [{ name: { contains: params.q, mode: 'insensitive' } }, { subject: { contains: params.q, mode: 'insensitive' } }] } : {}),
        ...(params.from || params.to ? { createdAt: { gte: params.from, lte: params.to } } : {}),
      },
      orderBy: { updatedAt: 'desc' },
      take: Math.min(200, params.limit ?? 100),
    });
    const stats = await this.stats(rows.map((r) => r.id));
    const { tracking } = await this.settings.get();
    return rows.map(({ design: _d, branding: _b, audience: _a, ...row }) => {
      const s = stats(row.id);
      const sent = (s.counts.accepted ?? 0) + (s.counts.delivered ?? 0);
      return {
        ...row,
        counts: s.counts,
        sent,
        openRate: sent && (tracking.opens || s.opened) ? s.opened / sent : null,
        clickRate: sent && (tracking.clicks || s.clicked) ? s.clicked / sent : null,
      };
    });
  }

  async get(id: number) {
    const row = await this.find(id);
    return { ...row, counts: await this.delivery.counts(id) };
  }

  private async data(input: CampaignInput, actor: Actor, previous?: EmailDesign) {
    const data: Prisma.EmailCampaignUncheckedUpdateInput = {};
    if (input.name !== undefined) data.name = oneLine(input.name, 120) || 'Untitled email';
    if (input.subject !== undefined) data.subject = oneLine(input.subject, 200);
    if (input.preheader !== undefined) data.preheader = oneLine(input.preheader, 200);
    if (input.category !== undefined) data.category = input.category;
    if (input.language !== undefined) data.language = input.language;
    if (input.senderName !== undefined) data.senderName = oneLine(input.senderName, 120);
    if (input.senderEmail !== undefined) data.senderEmail = addressField(input.senderEmail, 'Sender email');
    if (input.replyTo !== undefined) data.replyTo = addressField(input.replyTo, 'Reply-to');
    if (input.templateId !== undefined) data.templateId = input.templateId;
    if (input.design !== undefined) data.design = (await this.content.prepare(input.design, actor, previous)) as unknown as Prisma.InputJsonValue;
    if (input.audience !== undefined) data.audience = input.audience as unknown as Prisma.InputJsonValue;
    return data;
  }

  async create(input: CampaignInput & { sourceCampaignId?: number }, actor: Actor) {
    const settings = await this.settings.get();
    let defaults: CampaignInput = {
      name: 'Untitled email',
      category: 'newsletter',
      language: 'en',
      senderName: settings.sender.name,
      senderEmail: settings.sender.email,
      replyTo: settings.sender.replyTo,
      design: emptyDesign(),
      audience: { mode: 'all' },
    };
    if (input.templateId) {
      const t = await this.content.template(input.templateId);
      defaults = { ...defaults, name: t.name, subject: t.subject, preheader: t.preheader, category: t.category, language: t.language, design: t.design, templateId: t.id };
    }
    const template = defaults.design as EmailDesign;
    const data = await this.data({ ...defaults, ...input }, actor, template);
    const row = await this.prisma.emailCampaign.create({
      data: { ...(data as Prisma.EmailCampaignUncheckedCreateInput), createdBy: actor.email, sourceCampaignId: input.sourceCampaignId },
    });
    await this.settings.audit(actor, 'campaign.create', row.id);
    return this.get(row.id);
  }

  /** Turns an ad campaign from the Campaigns module into an email draft. */
  async createFromAd(adId: number, actor: Actor) {
    const ad = await this.prisma.campaign.findUnique({ where: { id: adId } });
    if (!ad) throw new NotFoundException('Campaign not found');
    const origin = publicSiteOrigin();
    const absolute = (u: string) => (u.startsWith('/') ? `${origin}${u}` : u);
    const blocks = [
      ...(ad.imageUrl ? [{ id: 'img', type: 'image', props: { src: absolute(ad.imageUrl), alt: ad.headline }, style: {} }] : []),
      { id: 'head', type: 'heading', props: { text: ad.headline, level: 2 }, style: {} },
      { id: 'body', type: 'paragraph', props: { html: `<p>${escapeHtml(ad.body).replace(/\n/g, '<br>')}</p>` }, style: {} },
      { id: 'cta', type: 'button', props: { label: ad.ctaLabel, url: absolute(ad.destination) }, style: {} },
    ];
    return this.create(
      {
        name: ad.name,
        subject: ad.headline,
        category: 'announcement',
        design: { version: 1, layout: 'branded', contentWidth: 600, blocks },
        sourceCampaignId: ad.id,
      },
      actor,
    );
  }

  async update(id: number, input: CampaignInput, actor: Actor) {
    const row = await this.find(id);
    if (row.status !== 'draft') {
      throw new ConflictException('Only drafts can be edited. Unschedule it first, or duplicate it.');
    }
    const data = await this.data(input, actor, row.design as unknown as EmailDesign);
    const updated = await this.prisma.emailCampaign.updateMany({ where: { id, status: 'draft' }, data });
    if (!updated.count) throw new ConflictException('This email is no longer a draft.');
    return this.get(id);
  }

  async duplicate(id: number, actor: Actor) {
    const row = await this.find(id);
    const copy = await this.prisma.emailCampaign.create({
      data: {
        name: `${row.name} (copy)`.slice(0, 120),
        subject: row.subject,
        preheader: row.preheader,
        category: row.category,
        language: row.language,
        senderName: row.senderName,
        senderEmail: row.senderEmail,
        replyTo: row.replyTo,
        templateId: row.templateId,
        design: row.design as Prisma.InputJsonValue,
        audience: row.audience as Prisma.InputJsonValue,
        createdBy: actor.email,
      },
    });
    await this.settings.audit(actor, 'campaign.duplicate', copy.id, { from: id });
    return this.get(copy.id);
  }

  async remove(id: number, actor: Actor) {
    await this.find(id);
    const history = await this.prisma.emailMessage.count({ where: { campaignId: id, kind: { not: 'test' } } });
    if (history) throw new ConflictException('This email has delivery history and is kept for the record.');
    await this.prisma.emailMessage.deleteMany({ where: { campaignId: id } });
    await this.prisma.emailCampaign.delete({ where: { id } });
    await this.settings.audit(actor, 'campaign.delete', id);
    return { ok: true };
  }

  private async senderAllowed(email: string): Promise<boolean> {
    if (!email) return true;
    const [{ sender }, configured] = await Promise.all([this.settings.get(), this.mail.configuredSenders()]);
    return [sender.email, ...sender.allowed, parseAddress(configured.from).address, configured.user ?? '']
      .map((a) => a.toLowerCase())
      .includes(email.toLowerCase());
  }

  async review(id: number) {
    const row = await this.find(id);
    const design = row.design as unknown as EmailDesign;
    const kind = kindOf(row.category);
    const settings = await this.settings.get();
    const problems = designProblems(design);
    const variables = usedVariables(row.subject, row.preheader, ...designStrings(design.blocks));
    let recipients: Person[] = [];
    let summary = null;
    let audienceError = '';
    try {
      ({ recipients, summary } = await this.audience.resolve(row.audience as unknown as AudienceSpec, kind));
    } catch (err) {
      audienceError = err instanceof Error ? err.message : 'Audience could not be resolved.';
    }
    const missing = variables.used.filter(
      (name) => !['unsubscribe_url', 'website_url'].includes(name) && recipients.some((p) => !(valuesFor(p) as Record<string, string>)[name]),
    );
    const configured = await this.mail.isConfigured();
    const senderOk = await this.senderAllowed(row.senderEmail);

    const check = (key: string, label: string, ok: boolean, detail: string) => ({ key, label, ok, detail });
    const checklist = [
      check('provider', 'Email provider configured', configured, configured ? 'SMTP settings are saved.' : 'Add SMTP settings first.'),
      check('sender', 'Sender allowed', senderOk, senderOk ? row.senderEmail || 'Default sender' : `${row.senderEmail} is not listed under Settings → Sender Identity.`),
      check('subject', 'Subject', row.subject.length >= 3, row.subject.length >= 3 ? row.subject : 'Write a subject of at least 3 characters.'),
      check('content', 'Content', !problems.content.length, problems.content.join(' ') || 'Content looks complete.'),
      check('links', 'Links and images', !problems.links.length, problems.links.join(' ') || 'All links are valid.'),
      check(
        'variables',
        'Personalization',
        !variables.unknown.length && !variables.malformed,
        variables.unknown.length
          ? `Unknown variables: ${variables.unknown.join(', ')}`
          : variables.malformed
            ? 'A variable has unbalanced braces.'
            : missing.length
              ? `Some recipients have no ${missing.join(', ')}; the fallback text is used.`
              : variables.used.length
                ? `Using ${variables.used.join(', ')}`
                : 'No variables used.',
      ),
      check(
        'audience',
        'Audience',
        recipients.length > 0 && recipients.length <= settings.delivery.maxRecipients,
        audienceError ||
          (recipients.length > settings.delivery.maxRecipients
            ? `${recipients.length} recipients is over the limit of ${settings.delivery.maxRecipients} per email.`
            : recipients.length
              ? `${recipients.length} eligible recipients`
              : 'No eligible recipients.'),
      ),
      check(
        'unsubscribe',
        'Unsubscribe link',
        true,
        kind === 'marketing' ? 'Added to the footer automatically.' : 'Not required for a transactional message.',
      ),
      check('suppression', 'Suppression list applied', true, 'Unsubscribed, bounced and blocked addresses are removed on the server.'),
    ];
    return {
      campaignId: id,
      status: row.status,
      kind,
      summary,
      recipientCount: recipients.length,
      sample: recipients[0] ? { email: recipients[0].email, name: recipients[0].name } : null,
      provider: (await this.mail.getPublicSettings()).provider,
      ratePerMinute: settings.delivery.ratePerMinute,
      checklist,
      ready: checklist.every((c) => c.ok),
    };
  }

  /** Preview for a specific registered recipient, or sample values. */
  async preview(id: number, userId?: number) {
    const row = await this.find(id);
    const person = userId ? (await this.audience.people([userId]))[0] : undefined;
    return this.content.preview({
      design: row.design as unknown as EmailDesign,
      subject: row.subject,
      preheader: row.preheader,
      language: row.language,
      kind: kindOf(row.category),
      values: person ? valuesFor(person) : undefined,
    });
  }

  /** Test mail goes only to the signed-in administrator. */
  async sendTest(id: number, actor: Actor) {
    const row = await this.find(id);
    if (!(await this.mail.isConfigured())) throw new BadRequestException('SMTP is not configured.');
    const to = normalizeEmail(actor.email ?? '');
    if (!EMAIL_RE.test(to)) throw new BadRequestException('Your admin account has no email address.');
    const settings = await this.settings.get();
    const mine = (await this.audience.people()).find((p) => p.email === to);
    const content: MessageContent = {
      subject: row.subject || '(no subject)',
      preheader: row.preheader,
      language: row.language,
      kind: kindOf(row.category),
      design: row.design as unknown as EmailDesign,
      branding: settings.branding,
      senderName: row.senderName,
      senderEmail: (await this.senderAllowed(row.senderEmail)) ? row.senderEmail : '',
      replyTo: row.replyTo,
    };
    const message = await this.prisma.emailMessage.create({
      data: {
        campaignId: id,
        email: to,
        kind: 'test',
        subject: content.subject,
        status: 'sending',
        attempts: 1,
        lockedAt: new Date(),
        payload: { values: mine ? valuesFor(mine) : { email: to }, content } as unknown as Prisma.InputJsonValue,
      },
    });
    const result = await this.delivery.deliver(message, settings);
    await this.settings.audit(actor, 'campaign.test', id, { ok: result.ok });
    if (!result.ok) throw new BadRequestException(`Test failed: ${result.error}`);
    return { ok: true, to };
  }

  private async assertReady(id: number, expected: number) {
    const review = await this.review(id);
    if (!review.ready) {
      throw new BadRequestException(review.checklist.filter((c) => !c.ok).map((c) => c.detail).join(' '));
    }
    if (review.recipientCount !== expected) {
      throw new ConflictException(`The audience changed: ${review.recipientCount} recipients now. Review and confirm again.`);
    }
    return review;
  }

  /** Idempotent: a second click or a retried request finds the email already queued. */
  async sendNow(id: number, expected: number, actor: Actor) {
    const row = await this.find(id);
    if (['queued', 'sending', 'completed', 'partially_failed', 'failed'].includes(row.status)) {
      return { ...(await this.get(id)), alreadyStarted: true };
    }
    if (row.status === 'cancelled') throw new ConflictException('This email was cancelled. Duplicate it to send again.');
    await this.assertReady(id, expected);
    const started = await this.launch(id, ['draft', 'scheduled']);
    if (started) await this.settings.audit(actor, 'campaign.send', id, { recipients: expected });
    return { ...(await this.get(id)), alreadyStarted: !started };
  }

  /** Queues one message per recipient. Returns false if another request got there first. */
  async launch(id: number, from: string[]): Promise<boolean> {
    const row = await this.find(id);
    const kind = kindOf(row.category);
    const { recipients } = await this.audience.resolve(row.audience as unknown as AudienceSpec, kind);
    const { branding, delivery } = await this.settings.get();
    const list = recipients.slice(0, delivery.maxRecipients);
    return this.prisma.$transaction(
      async (tx) => {
        const claim = await tx.emailCampaign.updateMany({
          where: { id, status: { in: from } },
          data: {
            status: list.length ? 'queued' : 'failed',
            startedAt: new Date(),
            completedAt: list.length ? null : new Date(),
            recipientCount: list.length,
            branding: branding as unknown as Prisma.InputJsonValue,
          },
        });
        if (!claim.count) return false;
        await tx.emailMessage.createMany({
          skipDuplicates: true,
          data: list.map((p) => ({
            campaignId: id,
            userId: p.userId,
            email: p.email,
            kind,
            subject: row.subject,
            payload: { values: valuesFor(p) } as Prisma.InputJsonValue,
            dedupeKey: `c:${id}:${p.email}`,
          })),
        });
        return true;
      },
      { timeout: 30_000 },
    );
  }

  async schedule(id: number, at: string, timezone: string, expected: number, actor: Actor) {
    const when = new Date(at);
    if (Number.isNaN(when.getTime()) || when.getTime() < Date.now() + 60_000) {
      throw new BadRequestException('Choose a time at least one minute from now.');
    }
    const row = await this.find(id);
    if (!['draft', 'scheduled'].includes(row.status)) throw new ConflictException('This email has already been sent or cancelled.');
    await this.assertReady(id, expected);
    const updated = await this.prisma.emailCampaign.updateMany({
      where: { id, status: row.status },
      data: { status: 'scheduled', scheduledAt: when, timezone: timezone.slice(0, 64) },
    });
    if (!updated.count) throw new ConflictException('This email changed. Reload and try again.');
    await this.settings.audit(actor, row.status === 'scheduled' ? 'campaign.reschedule' : 'campaign.schedule', id, { at: when.toISOString() });
    return this.get(id);
  }

  async unschedule(id: number, actor: Actor) {
    const updated = await this.prisma.emailCampaign.updateMany({
      where: { id, status: 'scheduled' },
      data: { status: 'draft', scheduledAt: null },
    });
    if (!updated.count) throw new ConflictException('This email is not scheduled.');
    await this.settings.audit(actor, 'campaign.unschedule', id);
    return this.get(id);
  }

  /** Stops everything not yet handed to the provider. */
  async cancel(id: number, actor: Actor) {
    const updated = await this.prisma.emailCampaign.updateMany({
      where: { id, status: { in: ['scheduled', 'queued', 'sending'] } },
      data: { status: 'cancelled', completedAt: new Date() },
    });
    if (!updated.count) throw new ConflictException('There is nothing to cancel.');
    const stopped = await this.prisma.emailMessage.updateMany({
      where: { campaignId: id, status: 'queued' },
      data: { status: 'cancelled' },
    });
    await this.settings.audit(actor, 'campaign.cancel', id, { stopped: stopped.count });
    return this.get(id);
  }

  /** Called by the worker. UTC comparison; each campaign can only be claimed once. */
  async launchDue(now = new Date()) {
    const due = await this.prisma.emailCampaign.findMany({
      where: { status: 'scheduled', scheduledAt: { lte: now } },
      select: { id: true },
      take: 5,
    });
    for (const { id } of due) await this.launch(id, ['scheduled']);
    return due.length;
  }
}
