import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { EmailAutomation, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AudienceService, eligibility, normalizeEmail, Person, valuesFor } from './audience.service';
import { EmailContentService } from './content.service';
import type { MessageContent } from './delivery.service';
import { Actor, EmailSettingsService } from './settings.service';

const DAY = 86_400_000;

export type Cadence = 'event' | 'daily' | 'weekly' | 'monthly' | 'window' | 'date';
export type Schedule = { dayOfWeek?: number; dayOfMonth?: number; hourUtc?: number; startDate?: string; endDate?: string; sendDate?: string };

type Definition = {
  key: string;
  name: string;
  trigger: string;
  audience: string;
  cadence: Cadence;
  kind: 'marketing' | 'transactional';
  template: string;
  frequencyDays: number;
  delayHours?: number;
  conditions?: { inactiveDays?: number };
  schedule?: Schedule;
};

export const AUTOMATIONS: Definition[] = [
  { key: 'welcome', name: 'Welcome', trigger: 'A new account is created', audience: 'Accounts created after you enable it', cadence: 'event', kind: 'transactional', template: 'Welcome', frequencyDays: 3650, delayHours: 1 },
  { key: 'reading_reminder', name: 'Reading reminder', trigger: 'A reader has paused', audience: 'Readers inactive for a few days (but active this month)', cadence: 'daily', kind: 'marketing', template: 'Keep reading', frequencyDays: 7, conditions: { inactiveDays: 3 }, schedule: { hourUtc: 15 } },
  { key: 'inactive_user', name: 'Inactive user', trigger: 'No activity for a long time', audience: 'Users inactive for the set number of days', cadence: 'daily', kind: 'marketing', template: 'A note', frequencyDays: 60, conditions: { inactiveDays: 30 }, schedule: { hourUtc: 15 } },
  { key: 'hifz_progress', name: 'Hifz progress', trigger: 'Weekly', audience: 'Users who practised hifz in the last 30 days', cadence: 'weekly', kind: 'marketing', template: 'Hifz check-in', frequencyDays: 7, schedule: { dayOfWeek: 1, hourUtc: 9 } },
  { key: 'weekly_summary', name: 'Weekly summary', trigger: 'Weekly', audience: 'Users active in the last 7 days', cadence: 'weekly', kind: 'marketing', template: 'Weekly digest', frequencyDays: 7, schedule: { dayOfWeek: 5, hourUtc: 9 } },
  { key: 'tajweed', name: 'Tajweed practice', trigger: 'Weekly', audience: 'Users who practised tajweed or set a tajweed goal', cadence: 'weekly', kind: 'marketing', template: 'Tajweed practice', frequencyDays: 7, schedule: { dayOfWeek: 3, hourUtc: 9 } },
  { key: 'ramadan', name: 'Ramadan', trigger: 'Between the dates you set', audience: 'All eligible users, once per window', cadence: 'window', kind: 'marketing', template: 'Quran in a year', frequencyDays: 300, schedule: { hourUtc: 9, startDate: '', endDate: '' } },
  { key: 'feedback_ack', name: 'Feedback acknowledgement', trigger: 'Feedback is submitted', audience: 'Feedback senders who left an email address', cadence: 'event', kind: 'transactional', template: 'Feedback thanks', frequencyDays: 7 },
  { key: 'feature_announcement', name: 'Feature announcement', trigger: 'On the date you set', audience: 'All eligible users, once', cadence: 'date', kind: 'marketing', template: 'What is new', frequencyDays: 1, schedule: { hourUtc: 9, sendDate: '' } },
  { key: 'monthly_newsletter', name: 'Monthly newsletter', trigger: 'Monthly', audience: 'All eligible users', cadence: 'monthly', kind: 'marketing', template: 'Weekly digest', frequencyDays: 28, schedule: { dayOfMonth: 1, hourUtc: 9 } },
];

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export function isDue(cadence: Cadence, schedule: Schedule, lastRunAt: Date | null, now: Date): boolean {
  if (cadence === 'event') return true;
  if (now.getUTCHours() < (schedule.hourUtc ?? 0)) return false;
  const today = dayKey(now);
  if (lastRunAt && dayKey(lastRunAt) === today) return false;
  if (cadence === 'weekly') return now.getUTCDay() === (schedule.dayOfWeek ?? 1);
  if (cadence === 'monthly') return now.getUTCDate() === (schedule.dayOfMonth ?? 1);
  if (cadence === 'date') return schedule.sendDate === today;
  if (cadence === 'window') return !!schedule.startDate && !!schedule.endDate && today >= schedule.startDate && today <= schedule.endDate;
  return true;
}

@Injectable()
export class AutomationsService {
  private readonly log = new Logger(AutomationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audience: AudienceService,
    private readonly content: EmailContentService,
    private readonly settings: EmailSettingsService,
  ) {}

  /** Creates missing rows, always disabled. */
  private async ensure(): Promise<EmailAutomation[]> {
    const rows = await this.prisma.emailAutomation.findMany();
    const missing = AUTOMATIONS.filter((d) => !rows.some((r) => r.key === d.key));
    if (!missing.length) return rows;
    await this.content.templates();
    for (const def of missing) {
      const template = await this.prisma.mailTemplate.findFirst({ where: { name: def.template } });
      await this.prisma.emailAutomation.upsert({
        where: { key: def.key },
        update: {},
        create: {
          key: def.key,
          templateId: template?.id,
          delayHours: def.delayHours ?? 0,
          frequencyDays: def.frequencyDays,
          conditions: (def.conditions ?? {}) as Prisma.InputJsonValue,
          schedule: (def.schedule ?? {}) as Prisma.InputJsonValue,
        },
      });
    }
    return this.prisma.emailAutomation.findMany();
  }

  async list() {
    const rows = await this.ensure();
    return Promise.all(
      AUTOMATIONS.map(async (def) => {
        const row = rows.find((r) => r.key === def.key)!;
        const history = await this.prisma.emailAutomationRun.findMany({ where: { automationId: row.id }, orderBy: { id: 'desc' }, take: 10 });
        return { ...def, ...row, history };
      }),
    );
  }

  async update(
    key: string,
    input: { enabled?: boolean; templateId?: number; delayHours?: number; frequencyDays?: number; inactiveDays?: number; schedule?: Schedule },
    actor: Actor,
  ) {
    const def = AUTOMATIONS.find((d) => d.key === key);
    if (!def) throw new NotFoundException('Automation not found');
    const row = (await this.ensure()).find((r) => r.key === key)!;
    const clamp = (v: number | undefined, min: number, max: number) => (v === undefined ? undefined : Math.min(max, Math.max(min, Math.round(v))));
    const date = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
    const merged = { ...(row.schedule as Schedule), ...input.schedule };
    const schedule: Schedule = {
      hourUtc: clamp(merged.hourUtc, 0, 23),
      dayOfWeek: clamp(merged.dayOfWeek, 0, 6),
      dayOfMonth: clamp(merged.dayOfMonth, 1, 28),
      startDate: merged.startDate === undefined ? undefined : date(merged.startDate),
      endDate: merged.endDate === undefined ? undefined : date(merged.endDate),
      sendDate: merged.sendDate === undefined ? undefined : date(merged.sendDate),
    };
    const templateId = input.templateId ?? row.templateId;
    const enabled = input.enabled ?? row.enabled;
    if (enabled) {
      if (!templateId || !(await this.prisma.mailTemplate.findUnique({ where: { id: templateId } }))) {
        throw new BadRequestException('Choose a template before enabling.');
      }
      if (def.cadence === 'window' && !(schedule.startDate && schedule.endDate)) throw new BadRequestException('Set the start and end dates first.');
      if (def.cadence === 'date' && !schedule.sendDate) throw new BadRequestException('Set the send date first.');
    }
    const updated = await this.prisma.emailAutomation.update({
      where: { key },
      data: {
        enabled,
        enabledAt: enabled && !row.enabled ? new Date() : row.enabledAt,
        templateId,
        delayHours: clamp(input.delayHours, 0, 720),
        frequencyDays: clamp(input.frequencyDays, 1, 3650),
        conditions: input.inactiveDays ? ({ inactiveDays: clamp(input.inactiveDays, 1, 365) } as Prisma.InputJsonValue) : undefined,
        schedule: JSON.parse(JSON.stringify(schedule)),
      },
    });
    await this.settings.audit(actor, enabled === row.enabled ? 'automation.update' : enabled ? 'automation.enable' : 'automation.disable', key);
    return updated;
  }

  async runDue(now = new Date()) {
    const rows = await this.prisma.emailAutomation.findMany({ where: { enabled: true } });
    for (const row of rows) {
      const def = AUTOMATIONS.find((d) => d.key === row.key);
      if (!def || !isDue(def.cadence, row.schedule as Schedule, row.lastRunAt, now)) continue;
      // Only the process that moves lastRunAt runs this round.
      const claim = await this.prisma.emailAutomation.updateMany({
        where: { id: row.id, enabled: true, lastRunAt: row.lastRunAt },
        data: { lastRunAt: now },
      });
      if (!claim.count) continue;
      try {
        await this.run(def, row, now);
      } catch (err) {
        const error = err instanceof Error ? err.message : String(err);
        this.log.error(`Automation ${row.key} failed: ${error}`);
        await this.prisma.emailAutomationRun.create({ data: { automationId: row.id, error: error.slice(0, 500) } });
      }
    }
  }

  private async candidates(def: Definition, row: EmailAutomation, now: Date): Promise<{ person: Person; bucket: string }[]> {
    const age = (d: Date | null) => (d ? now.getTime() - d.getTime() : Number.POSITIVE_INFINITY);
    const since = row.enabledAt ?? now;
    const before = new Date(now.getTime() - row.delayHours * 3_600_000);

    if (def.key === 'feedback_ack') {
      const feedback = await this.prisma.feedback.findMany({
        where: { email: { not: null }, createdAt: { gte: since, lte: before } },
        orderBy: { id: 'desc' },
        take: 200,
      });
      const people = await this.audience.lookup(feedback.map((f) => normalizeEmail(f.email!)));
      return feedback.map((f) => ({
        person: { ...people.get(normalizeEmail(f.email!))!, name: f.name },
        bucket: `f${f.id}`,
      }));
    }

    const inactiveDays = (row.conditions as { inactiveDays?: number }).inactiveDays ?? def.conditions?.inactiveDays ?? 30;
    const schedule = row.schedule as Schedule;
    const bucket =
      def.key === 'welcome' ? 'once' : def.cadence === 'window' ? `${schedule.startDate}` : def.cadence === 'date' ? `${schedule.sendDate}` : dayKey(now);
    const people = (await this.audience.people()).filter((p) => {
      switch (def.key) {
        case 'welcome':
          return !!p.registeredAt && p.registeredAt >= since && p.registeredAt <= before;
        case 'reading_reminder':
          return p.reader && !!p.lastActiveAt && age(p.lastActiveAt) >= inactiveDays * DAY && age(p.lastActiveAt) < 30 * DAY;
        case 'inactive_user':
          return age(p.lastActiveAt ?? p.registeredAt) >= inactiveDays * DAY;
        case 'hifz_progress':
          return p.hifz && age(p.lastActiveAt) < 30 * DAY;
        case 'weekly_summary':
          return age(p.lastActiveAt) < 7 * DAY;
        case 'tajweed':
          return p.tajweed;
        default:
          return true;
      }
    });
    return people.map((person) => ({ person, bucket }));
  }

  private async run(def: Definition, row: EmailAutomation, now: Date) {
    const settings = await this.settings.get();
    const template = await this.prisma.mailTemplate.findUnique({ where: { id: row.templateId ?? 0 } });
    if (!template) throw new Error('The template for this automation was deleted.');
    const found = await this.candidates(def, row, now);
    if (!found.length) return;

    const recent = await this.prisma.emailMessage.findMany({
      where: { automationId: row.id, createdAt: { gt: new Date(now.getTime() - row.frequencyDays * DAY) } },
      select: { email: true },
    });
    const capped = new Set(recent.map((r) => r.email));
    const content: MessageContent = {
      subject: template.subject,
      preheader: template.preheader ?? '',
      language: template.language,
      kind: def.kind,
      design: this.content.designOf(template),
      branding: settings.branding,
      senderName: settings.sender.name,
      senderEmail: settings.sender.email,
      replyTo: settings.sender.replyTo,
    };
    const messages: Prisma.EmailMessageCreateManyInput[] = [];
    for (const { person, bucket } of found) {
      if (messages.length >= settings.delivery.maxRecipients) break;
      if (capped.has(person.email) || eligibility(person, def.kind, settings.delivery.requireConsent) !== 'eligible') continue;
      capped.add(person.email);
      messages.push({
        automationId: row.id,
        userId: person.userId,
        email: person.email,
        kind: def.kind,
        subject: template.subject,
        payload: { values: valuesFor(person), content } as unknown as Prisma.InputJsonValue,
        dedupeKey: `a:${row.id}:${person.email}:${bucket}`,
      });
    }
    const queued = messages.length ? (await this.prisma.emailMessage.createMany({ data: messages, skipDuplicates: true })).count : 0;
    // Event triggers are checked every minute; only record rounds that did something.
    if (def.cadence !== 'event' || queued) {
      await this.prisma.emailAutomationRun.create({
        data: { automationId: row.id, matched: found.length, queued, skipped: found.length - queued },
      });
    }
  }
}
