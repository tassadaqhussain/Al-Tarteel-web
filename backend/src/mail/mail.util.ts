import { Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

const log = new Logger('Mail');

export type ResolvedMailConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string | null;
  notifyEmail: string | null;
  smtpUrl: string | null;
  source: 'database' | 'env';
};

export function envMailConfig(): ResolvedMailConfig | null {
  const smtpUrl = process.env.SMTP_URL?.trim() || null;
  const host = process.env.SMTP_HOST?.trim() || '';
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  if (!smtpUrl && (!host || !user || !pass)) return null;

  const port = Number(process.env.SMTP_PORT || (smtpUrl ? 465 : 587));
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  return {
    host,
    port: Number.isFinite(port) ? port : 587,
    secure,
    user,
    pass,
    from: process.env.SMTP_FROM?.trim() || null,
    notifyEmail: process.env.FEEDBACK_NOTIFY_EMAIL?.trim() || null,
    smtpUrl,
    source: 'env',
  };
}

export function isEnvMailConfigured(): boolean {
  return envMailConfig() != null;
}

/** Plain-port SMTP must upgrade with STARTTLS, so passwords and sign-in codes never travel in clear. */
function requireStartTls(host: string): boolean {
  if (process.env.SMTP_REQUIRE_TLS === 'false') return false;
  return !['localhost', '127.0.0.1', '::1', '[::1]'].includes(host);
}

export function secureSmtpUrl(raw: string): string {
  const url = new URL(raw);
  if (url.protocol === 'smtp:' && !url.searchParams.has('requireTLS') && requireStartTls(url.hostname)) {
    url.searchParams.set('requireTLS', 'true');
  }
  return url.toString();
}

export function createTransporter(config: ResolvedMailConfig): Transporter {
  if (config.smtpUrl) {
    return nodemailer.createTransport(secureSmtpUrl(config.smtpUrl));
  }
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    requireTLS: !config.secure && requireStartTls(config.host),
    auth: { user: config.user, pass: config.pass },
  });
}

export function fromAddress(config: ResolvedMailConfig): string {
  return config.from?.trim() || config.user?.trim() || 'noreply@quranpilot.com';
}

export function notifyAddress(config: ResolvedMailConfig): string | null {
  return config.notifyEmail?.trim() || config.user?.trim() || null;
}

export type OutgoingMail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  /** Overrides the configured From. Passed as an address object, never concatenated. */
  from?: { name: string; address: string };
  headers?: Record<string, string>;
};

export type SendResult =
  | { ok: true; messageId?: string }
  | { ok: false; error: string; code?: number; command?: string };

export async function sendWithTransporter(
  transport: Transporter,
  config: ResolvedMailConfig,
  opts: OutgoingMail,
): Promise<SendResult> {
  try {
    const info = await transport.sendMail({
      from: opts.from?.address ? opts.from : fromAddress(config),
      to: opts.to,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
      replyTo: opts.replyTo,
      headers: opts.headers,
    });
    return { ok: true, messageId: info?.messageId };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    const code = (err as { responseCode?: number })?.responseCode;
    const command = (err as { command?: string })?.command;
    log.error(`Failed to send mail: ${error}`);
    return { ok: false, error, code, command };
  }
}
