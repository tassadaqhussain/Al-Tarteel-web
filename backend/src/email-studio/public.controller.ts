import { Body, Controller, Get, Header, Headers, NotFoundException, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { escapeHtml, publicSiteOrigin } from '../mail/user-email.template';
import { PrismaService } from '../prisma/prisma.service';
import { AudienceService } from './audience.service';
import { DeliveryService } from './delivery.service';
import { EmailSettingsService } from './settings.service';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

function page(title: string, body: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} — QuranPilot</title></head><body style="font-family:system-ui,sans-serif;max-width:460px;margin:56px auto;padding:0 20px;color:#17232F;text-align:center"><h1 style="color:#103C32;font-size:22px">${title}</h1>${body}<p style="margin-top:28px"><a href="${publicSiteOrigin()}" style="color:#08664F">Return to QuranPilot</a></p></body></html>`;
}

const button = (label: string, name = '', value = '') =>
  `<button type="submit"${name ? ` name="${name}" value="${value}"` : ''} style="background:#08664F;color:#fff;border:0;border-radius:8px;padding:11px 20px;font-size:15px;cursor:pointer">${label}</button>`;

/** Endpoints reached from inside an email. Access is proven by a signed token only. */
@ApiTags('Email links')
@Controller('email')
export class EmailPublicController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: EmailSettingsService,
    private readonly audience: AudienceService,
    private readonly delivery: DeliveryService,
  ) {}

  private read(token: string) {
    const data = this.settings.readToken(token, 'u');
    return data ? { email: String(data.e), messageId: data.m ? Number(data.m) : undefined } : null;
  }

  private async optOut(email: string, messageId?: number) {
    await this.audience.suppress(email, 'unsubscribed', 'link');
    await this.prisma.emailPreference.upsert({
      where: { email },
      create: { email, marketingConsent: false, consentSource: 'unsubscribe link', consentAt: new Date() },
      update: { marketingConsent: false, consentSource: 'unsubscribe link', consentAt: new Date() },
    });
    await this.prisma.dailySubscriber.updateMany({ where: { email }, data: { status: 'unsubscribed' } });
    await this.prisma.emailMessage.updateMany({ where: { email, kind: 'marketing', status: 'queued' }, data: { status: 'cancelled' } });
    if (messageId) await this.delivery.recordEvent(messageId, 'unsubscribe');
    await this.settings.audit({ email }, 'recipient.unsubscribe', email);
  }

  /** A GET only asks, so mail scanners that open links cannot unsubscribe anyone. */
  @Get('unsubscribe')
  @UseGuards(ThrottlerGuard)
  @Header('Content-Type', 'text/html; charset=utf-8')
  confirm(@Query('token') token = '') {
    const data = this.read(token);
    if (!data) return page('Link not valid', '<p>This unsubscribe link is not valid.</p>');
    return page(
      'Unsubscribe',
      `<p>Stop marketing emails to <strong>${escapeHtml(data.email)}</strong>?</p><form method="post" action="?token=${escapeHtml(token)}">${button('Unsubscribe')}</form>`,
    );
  }

  /** Also serves one-click unsubscribe (RFC 8058) from mail apps. */
  @Post('unsubscribe')
  @UseGuards(ThrottlerGuard)
  @Header('Content-Type', 'text/html; charset=utf-8')
  async unsubscribe(@Query('token') token = '') {
    const data = this.read(token);
    if (!data) return page('Link not valid', '<p>This unsubscribe link is not valid.</p>');
    await this.optOut(data.email, data.messageId);
    return page('Unsubscribed', '<p>You will not receive further marketing emails. Account messages, such as sign-in codes, still arrive.</p>');
  }

  @Get('preferences')
  @UseGuards(ThrottlerGuard)
  @Header('Content-Type', 'text/html; charset=utf-8')
  async preferences(@Query('token') token = '') {
    const data = this.read(token);
    if (!data) return page('Link not valid', '<p>This preferences link is not valid.</p>');
    const [preference, suppression] = await Promise.all([
      this.prisma.emailPreference.findUnique({ where: { email: data.email } }),
      this.prisma.emailSuppression.findUnique({ where: { email: data.email } }),
    ]);
    const subscribed = Boolean(preference?.marketingConsent) && !suppression;
    return page(
      'Email preferences',
      `<p><strong>${escapeHtml(data.email)}</strong> is ${subscribed ? 'subscribed to' : 'not subscribed to'} updates and reminders.</p><form method="post" action="?token=${escapeHtml(token)}">${subscribed ? button('Unsubscribe', 'action', 'unsubscribe') : button('Subscribe', 'action', 'subscribe')}</form>`,
    );
  }

  @Post('preferences')
  @UseGuards(ThrottlerGuard)
  @Header('Content-Type', 'text/html; charset=utf-8')
  async savePreferences(@Query('token') token = '', @Body('action') action = '') {
    const data = this.read(token);
    if (!data) return page('Link not valid', '<p>This preferences link is not valid.</p>');
    if (action !== 'subscribe') {
      await this.optOut(data.email, data.messageId);
      return page('Unsubscribed', '<p>Your preference has been saved.</p>');
    }
    // Only the recipient's own opt-out is lifted; bounce, complaint and admin blocks stay.
    await this.prisma.emailSuppression.deleteMany({ where: { email: data.email, reason: 'unsubscribed' } });
    const consent = { marketingConsent: true, consentSource: 'preference page', consentAt: new Date() };
    await this.prisma.emailPreference.upsert({ where: { email: data.email }, create: { email: data.email, ...consent }, update: consent });
    await this.settings.audit({ email: data.email }, 'recipient.subscribe', data.email);
    return page('Subscribed', '<p>Your preference has been saved.</p>');
  }

  @Get('open')
  async open(@Query('token') token = '', @Res() res: Response) {
    const data = this.settings.readToken(token, 'o');
    if (data) await this.delivery.recordEvent(Number(data.m), 'open');
    res.set({ 'Content-Type': 'image/gif', 'Cache-Control': 'no-store' }).send(PIXEL);
  }

  /** Redirects only to addresses signed by us, so this is not an open redirect. */
  @Get('click')
  async click(@Query('token') token = '', @Res() res: Response) {
    const data = this.settings.readToken(token, 'c');
    if (!data || !/^https?:\/\//i.test(String(data.u))) throw new NotFoundException('Link not valid');
    await this.delivery.recordEvent(Number(data.m), 'click');
    res.redirect(302, String(data.u));
  }

  @Post('webhooks/events')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 600, ttl: 60_000 } })
  webhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-qp-signature') signature: string,
    @Headers('x-qp-timestamp') timestamp: string,
    @Body('events') events: unknown,
  ) {
    this.delivery.verifyWebhook(req.rawBody, signature, timestamp);
    return this.delivery.applyWebhook(events);
  }
}
