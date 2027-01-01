import { promises as dns } from 'node:dns';
import {
  BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, Query, Req, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Prisma } from '@prisma/client';
import { AdminGuard } from '../admin/guards/admin.guard';
import { MailService } from '../mail/mail.service';
import { UpsertMailSettingsDto } from '../mail/dto/upsert-mail-settings.dto';
import { EMAIL_LAYOUTS } from '../mail/user-email.template';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../users/guards/jwt-auth.guard';
import { AudienceFilters, AudienceService, AudienceSpec, EMAIL_RE, valuesFor } from './audience.service';
import { AutomationsService } from './automations.service';
import { EmailCampaignsService } from './campaigns.service';
import { CATEGORIES, EmailContentService, kindOf } from './content.service';
import { VARIABLES } from './content/variables';
import { DeliveryService, parseAddress } from './delivery.service';
import {
  AudienceDto, AutomationDto, BrandingDto, CampaignDto, ConfirmSendDto, ConsentDto, DeliverySettingsDto, DomainDto,
  ImportDto, LANGUAGES, RenderDto, ScheduleDto, SegmentDto, SenderDto, SuppressionDto, TemplateDto, TrackingDto,
} from './dto';
import { SameOriginGuard } from './origin.guard';
import { EmailReportsService, parseRange } from './reports.service';
import { Actor, EmailSettingsService } from './settings.service';

type AuthedRequest = { user: Actor };

/** SMTP presets. Every provider here is driven over SMTP, which is what is implemented. */
export const PROVIDERS = [
  { id: 'gmail', name: 'Gmail', host: 'smtp.gmail.com', port: 587, secure: false, hint: 'Use a Google app password. About 500 messages a day.' },
  { id: 'ses', name: 'Amazon SES', host: 'email-smtp.us-east-1.amazonaws.com', port: 587, secure: false, hint: 'Use SES SMTP credentials and your region’s host.' },
  { id: 'resend', name: 'Resend', host: 'smtp.resend.com', port: 465, secure: true, hint: 'Username "resend", password = API key.' },
  { id: 'brevo', name: 'Brevo', host: 'smtp-relay.brevo.com', port: 587, secure: false, hint: 'Use your Brevo SMTP login and SMTP key.' },
  { id: 'sendgrid', name: 'SendGrid', host: 'smtp.sendgrid.net', port: 587, secure: false, hint: 'Username "apikey", password = API key.' },
  { id: 'mailgun', name: 'Mailgun', host: 'smtp.mailgun.org', port: 587, secure: false, hint: 'Use the SMTP credentials of your sending domain.' },
  { id: 'custom', name: 'Custom SMTP', host: '', port: 587, secure: false, hint: 'Any SMTP server with STARTTLS or TLS.' },
];

const flag = (v?: string) => v === 'true' || v === '1';

function filtersFrom(q: Record<string, string>): AudienceFilters {
  return {
    q: q.q?.slice(0, 120),
    activity: q.activity === 'active' || q.activity === 'inactive' ? q.activity : undefined,
    newOnly: flag(q.newOnly),
    readers: flag(q.readers),
    listeners: flag(q.listeners),
    hifz: flag(q.hifz),
    tajweed: flag(q.tajweed),
    language: q.language,
    registeredFrom: q.registeredFrom,
    registeredTo: q.registeredTo,
    subscription: q.subscription as AudienceFilters['subscription'],
  };
}

@ApiTags('Email Studio')
@ApiBearerAuth()
@Controller('admin/email-studio')
@UseGuards(JwtAuthGuard, AdminGuard, SameOriginGuard)
export class EmailStudioController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly settings: EmailSettingsService,
    private readonly content: EmailContentService,
    private readonly audience: AudienceService,
    private readonly campaigns: EmailCampaignsService,
    private readonly delivery: DeliveryService,
    private readonly reports: EmailReportsService,
    private readonly automations: AutomationsService,
  ) {}

  @Get('meta')
  async meta(@Req() req: AuthedRequest) {
    return {
      variables: VARIABLES,
      categories: CATEGORIES,
      languages: LANGUAGES,
      layouts: EMAIL_LAYOUTS,
      translators: await this.content.translators(),
      canUseCustomHtml: this.settings.canUseCustomHtml(req.user),
      adminEmail: req.user.email ?? null,
    };
  }

  @Get('overview')
  overview(@Query('from') from?: string, @Query('to') to?: string) {
    return this.reports.overview(parseRange(from, to));
  }

  @Get('analytics')
  analytics(@Query('from') from?: string, @Query('to') to?: string) {
    return this.reports.analytics(parseRange(from, to));
  }

  @Post('render')
  async render(@Req() req: AuthedRequest, @Body() dto: RenderDto) {
    const design = await this.content.prepare(dto.design, req.user, dto.design as never);
    const person = dto.userId ? (await this.audience.people([dto.userId]))[0] : undefined;
    return this.content.preview({
      design,
      subject: dto.subject,
      preheader: dto.preheader ?? '',
      language: dto.language,
      kind: kindOf(dto.category),
      values: person ? valuesFor(person) : undefined,
    });
  }

  @Get('verse')
  verse(@Query('surah', ParseIntPipe) surah: number, @Query('ayah', ParseIntPipe) ayah: number, @Query('translator') translator?: string) {
    return this.content.verse(surah, ayah, translator);
  }

  // ——— Templates ———

  @Get('templates')
  templates() {
    return this.content.templates();
  }

  @Get('templates/:id')
  template(@Param('id', ParseIntPipe) id: number) {
    return this.content.template(id);
  }

  @Post('templates')
  createTemplate(@Req() req: AuthedRequest, @Body() dto: TemplateDto) {
    return this.content.createTemplate(dto, req.user);
  }

  @Put('templates/:id')
  updateTemplate(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: TemplateDto) {
    return this.content.updateTemplate(id, dto, req.user);
  }

  @Post('templates/:id/duplicate')
  duplicateTemplate(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.content.duplicateTemplate(id, req.user);
  }

  @Delete('templates/:id')
  deleteTemplate(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.content.deleteTemplate(id, req.user);
  }

  // ——— Audience ———

  @Get('audience')
  people(@Query() q: Record<string, string>) {
    return this.audience.list({
      filters: filtersFrom(q),
      page: Number(q.page) || 1,
      limit: Number(q.limit) || 25,
      kind: q.kind === 'transactional' ? 'transactional' : 'marketing',
    });
  }

  @Post('audience/resolve')
  async resolve(@Body() dto: AudienceDto, @Query('category') category = 'newsletter') {
    const { recipients, summary } = await this.audience.resolve(dto as AudienceSpec, kindOf(category));
    return { summary, sample: recipients.slice(0, 20).map((p) => ({ id: p.userId, email: p.email, name: p.name })) };
  }

  @Get('segments')
  segments() {
    return this.audience.segments();
  }

  @Post('segments')
  createSegment(@Body() dto: SegmentDto) {
    return this.audience.createSegment(dto.name, dto.filters);
  }

  @Delete('segments/:id')
  deleteSegment(@Param('id', ParseIntPipe) id: number) {
    return this.audience.deleteSegment(id);
  }

  @Get('imports')
  imports() {
    return this.audience.importLists();
  }

  @Post('imports')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  importContacts(@Req() req: AuthedRequest, @Body() dto: ImportDto) {
    return this.audience.importContacts(req.user, dto);
  }

  @Delete('imports/:id')
  deleteImport(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.audience.deleteImportList(req.user, id);
  }

  @Post('consent')
  consent(@Req() req: AuthedRequest, @Body() dto: ConsentDto) {
    return this.audience.setConsent(req.user, dto.userIds ?? [], dto.consent, dto.source, {
      allMatching: dto.allMatching,
      filters: dto.filters as AudienceFilters | undefined,
      excludeIds: dto.excludeIds,
    });
  }

  @Get('suppressions')
  suppressions(@Query('q') q = '', @Query('page') page?: string) {
    return this.audience.suppressions(q, Math.max(1, Number(page) || 1));
  }

  @Post('suppressions')
  async suppress(@Req() req: AuthedRequest, @Body() dto: SuppressionDto) {
    const row = await this.audience.suppress(dto.email, dto.reason, 'admin');
    await this.settings.audit(req.user, 'suppression.add', row.email, { reason: dto.reason });
    return row;
  }

  @Delete('suppressions/:id')
  unsuppress(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.audience.unsuppress(req.user, id);
  }

  // ——— Email campaigns ———

  @Get('campaigns')
  list(@Query('status') status?: string, @Query('q') q?: string) {
    return this.campaigns.list({ status, q });
  }

  @Post('campaigns')
  create(@Req() req: AuthedRequest, @Body() dto: CampaignDto) {
    return this.campaigns.create(dto, req.user);
  }

  @Post('campaigns/from-ad/:adId')
  fromAd(@Req() req: AuthedRequest, @Param('adId', ParseIntPipe) adId: number) {
    return this.campaigns.createFromAd(adId, req.user);
  }

  @Get('campaigns/:id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.campaigns.get(id);
  }

  @Patch('campaigns/:id')
  update(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: CampaignDto) {
    return this.campaigns.update(id, dto, req.user);
  }

  @Delete('campaigns/:id')
  remove(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.campaigns.remove(id, req.user);
  }

  @Post('campaigns/:id/duplicate')
  duplicate(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.campaigns.duplicate(id, req.user);
  }

  @Get('campaigns/:id/review')
  review(@Param('id', ParseIntPipe) id: number) {
    return this.campaigns.review(id);
  }

  @Get('campaigns/:id/preview')
  preview(@Param('id', ParseIntPipe) id: number, @Query('userId') userId?: string) {
    return this.campaigns.preview(id, Number(userId) || undefined);
  }

  @Post('campaigns/:id/test')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  test(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.campaigns.sendTest(id, req.user);
  }

  @Post('campaigns/:id/send')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  send(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: ConfirmSendDto) {
    return this.campaigns.sendNow(id, dto.expectedRecipients, req.user);
  }

  @Post('campaigns/:id/schedule')
  schedule(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: ScheduleDto) {
    return this.campaigns.schedule(id, dto.at, dto.timezone, dto.expectedRecipients, req.user);
  }

  @Post('campaigns/:id/unschedule')
  unschedule(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.campaigns.unschedule(id, req.user);
  }

  @Post('campaigns/:id/cancel')
  cancel(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.campaigns.cancel(id, req.user);
  }

  @Post('campaigns/:id/retry')
  async retryCampaign(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    const queued = await this.delivery.retry({ campaignId: id });
    await this.settings.audit(req.user, 'campaign.retry', id, { queued });
    return { queued };
  }

  // ——— History ———

  @Get('messages')
  history(@Query() q: Record<string, string>) {
    return this.reports.history({
      q: q.q,
      status: q.status,
      provider: q.provider,
      campaignId: Number(q.campaignId) || undefined,
      from: q.from,
      to: q.to,
      page: Number(q.page) || 1,
    });
  }

  @Get('messages/:id')
  message(@Param('id', ParseIntPipe) id: number) {
    return this.reports.messageDetail(id);
  }

  @Post('messages/:id/retry')
  async retryMessage(@Req() req: AuthedRequest, @Param('id', ParseIntPipe) id: number) {
    const queued = await this.delivery.retry({ id });
    if (!queued) throw new BadRequestException('Only failed messages can be retried.');
    await this.settings.audit(req.user, 'message.retry', id);
    return { queued };
  }

  // ——— Automations ———

  @Get('automations')
  automationList() {
    return this.automations.list();
  }

  @Patch('automations/:key')
  automationUpdate(@Req() req: AuthedRequest, @Param('key') key: string, @Body() dto: AutomationDto) {
    return this.automations.update(key, dto, req.user);
  }

  // ——— Settings ———

  @Get('settings')
  async getSettings() {
    const { seeded: _seeded, ...studio } = await this.settings.get();
    return {
      smtp: await this.mail.getPublicSettings(),
      studio,
      providers: PROVIDERS,
      webhooks: {
        configured: Boolean(process.env.EMAIL_WEBHOOK_SECRET),
        url: `${this.settings.publicApiBase()}/email/webhooks/events`,
      },
      encryption: Boolean(process.env.DATA_ENCRYPTION_KEY),
    };
  }

  @Patch('settings/smtp')
  async saveSmtp(@Req() req: AuthedRequest, @Body() dto: UpsertMailSettingsDto) {
    const saved = await this.mail.upsertSettings(dto);
    await this.settings.audit(req.user, 'settings.smtp', dto.host);
    return saved;
  }

  @Post('settings/smtp/verify')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async verify() {
    const result = await this.mail.verifyConnection();
    if (result.ok) {
      const { status } = await this.settings.get();
      await this.settings.save('status', { ...status, lastVerifiedAt: new Date().toISOString() });
    } else {
      await this.settings.recordDelivery(false, result.error);
    }
    return result;
  }

  @Post('settings/smtp/test')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async smtpTest(@Req() req: AuthedRequest) {
    const to = req.user.email ?? '';
    if (!EMAIL_RE.test(to)) throw new BadRequestException('Your admin account has no email address.');
    const { sender } = await this.settings.get();
    const configured = await this.mail.configuredSenders();
    const address = sender.email || parseAddress(configured.from || configured.user).address;
    const result = await this.mail.sendMailResult({
      to,
      from: address.includes('@') ? { name: sender.name, address } : undefined,
      subject: 'QuranPilot test email',
      text: 'This is a test from Email Studio. Your SMTP settings work.',
    });
    await this.settings.recordDelivery(result.ok, result.ok ? undefined : result.error);
    await this.settings.audit(req.user, 'settings.smtp.test', to, { ok: result.ok });
    if (!result.ok) throw new BadRequestException(`Test failed: ${result.error}`);
    return { ok: true, to };
  }

  @Patch('settings/sender')
  async sender(@Req() req: AuthedRequest, @Body() dto: SenderDto) {
    await this.settings.audit(req.user, 'settings.sender');
    return this.settings.save('sender', {
      name: dto.name.replace(/[\r\n]+/g, ' ').trim(),
      email: dto.email.toLowerCase(),
      replyTo: dto.replyTo.toLowerCase(),
      allowed: dto.allowed.map((a) => a.toLowerCase()),
    });
  }

  @Patch('settings/branding')
  async branding(@Req() req: AuthedRequest, @Body() dto: BrandingDto) {
    const social: Record<string, string> = {};
    for (const key of ['x', 'facebook', 'instagram', 'youtube', 'telegram', 'whatsapp']) {
      const url = String(dto.social?.[key] ?? '').trim();
      if (url && !/^https:\/\/[^\s"<>]+$/i.test(url)) throw new BadRequestException(`The ${key} link must start with https://`);
      if (url) social[key] = url;
    }
    await this.settings.audit(req.user, 'settings.branding');
    return this.settings.save('branding', { ...dto, social });
  }

  @Patch('settings/delivery')
  async deliverySettings(@Req() req: AuthedRequest, @Body() dto: DeliverySettingsDto) {
    await this.settings.audit(req.user, 'settings.delivery', undefined, { ...dto } as Prisma.JsonObject);
    return this.settings.save('delivery', { ...dto });
  }

  @Patch('settings/tracking')
  async tracking(@Req() req: AuthedRequest, @Body() dto: TrackingDto) {
    await this.settings.audit(req.user, 'settings.tracking', undefined, { ...dto } as Prisma.JsonObject);
    return this.settings.save('tracking', { ...dto });
  }

  @Patch('settings/domain')
  domain(@Body() dto: DomainDto) {
    return this.settings.save('domain', { dkimSelector: dto.dkimSelector.replace(/[^a-z0-9._-]/gi, '') });
  }

  /** Live DNS lookups for the sending domain. */
  @Get('settings/domain-check')
  async domainCheck() {
    const { sender, domain } = await this.settings.get();
    const configured = await this.mail.configuredSenders();
    const address = sender.email || parseAddress(configured.from || configured.user).address;
    const host = address.split('@')[1]?.toLowerCase();
    if (!host) return { domain: null, records: [] };
    const txt = async (name: string, match: RegExp) => {
      try {
        return (await dns.resolveTxt(name)).map((parts) => parts.join('')).find((v) => match.test(v)) ?? null;
      } catch {
        return null;
      }
    };
    const records = [
      { type: 'SPF', name: host, value: await txt(host, /^v=spf1/i) },
      { type: 'DMARC', name: `_dmarc.${host}`, value: await txt(`_dmarc.${host}`, /^v=DMARC1/i) },
    ];
    if (domain.dkimSelector) {
      const name = `${domain.dkimSelector}._domainkey.${host}`;
      records.push({ type: 'DKIM', name, value: await txt(name, /p=/) });
    }
    return { domain: host, records };
  }

  @Get('settings/audit')
  audit() {
    return this.prisma.emailAuditLog.findMany({ orderBy: { id: 'desc' }, take: 100 });
  }
}
