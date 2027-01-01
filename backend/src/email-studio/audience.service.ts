import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { publicSiteOrigin } from '../mail/user-email.template';
import type { VariableValues } from './content/variables';
import { Actor, EmailSettingsService } from './settings.service';

const DAY = 86_400_000;
export const EMAIL_RE = /^[^\s@<>(),;:"\\[\]]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
export const normalizeEmail = (v: string) => v.trim().toLowerCase();

export type AudienceFilters = {
  q?: string;
  activity?: 'active' | 'inactive';
  newOnly?: boolean;
  readers?: boolean;
  listeners?: boolean;
  hifz?: boolean;
  tajweed?: boolean;
  language?: string;
  registeredFrom?: string;
  registeredTo?: string;
  subscription?: 'subscribed' | 'unsubscribed' | 'not_recorded' | 'daily';
};

export type AudienceSpec = {
  mode: 'all' | 'selected' | 'segment' | 'filter' | 'import' | 'subscribers';
  userIds?: number[];
  excludeIds?: number[];
  segmentId?: number;
  listId?: number;
  filters?: AudienceFilters;
};

export type Eligibility = 'eligible' | 'invalid' | 'unsubscribed' | 'suppressed' | 'no_consent';

export type Person = {
  userId: number | null;
  email: string;
  name: string | null;
  registeredAt: Date | null;
  lastActiveAt: Date | null;
  language: string | null;
  consent: boolean;
  dailySubscriber: boolean;
  suppression: string | null;
  reader: boolean;
  listener: boolean;
  hifz: boolean;
  tajweed: boolean;
  readingProgress: string | null;
  continueUrl: string | null;
  hifzProgress: string | null;
};

export type Summary = {
  matching: number;
  selected: number;
  excluded: number;
  unsubscribed: number;
  invalid: number;
  suppressed: number;
  noConsent: number;
  eligible: number;
};

export function eligibility(person: Person, kind: string, requireConsent: boolean): Eligibility {
  if (!EMAIL_RE.test(person.email)) return 'invalid';
  if (person.suppression === 'unsubscribed') return kind === 'marketing' ? 'unsubscribed' : 'eligible';
  // Bounces, complaints and manual blocks apply to every kind of mail.
  if (person.suppression) return 'suppressed';
  if (kind === 'marketing' && requireConsent && !person.consent) return 'no_consent';
  return 'eligible';
}

export function matches(p: Person, f: AudienceFilters, now = Date.now()): boolean {
  const q = f.q?.trim().toLowerCase();
  if (q && !p.email.includes(q) && !(p.name ?? '').toLowerCase().includes(q)) return false;
  const recent = p.lastActiveAt != null && now - p.lastActiveAt.getTime() < 30 * DAY;
  if (f.activity === 'active' && !recent) return false;
  if (f.activity === 'inactive' && recent) return false;
  if (f.newOnly && !(p.registeredAt && now - p.registeredAt.getTime() < 30 * DAY)) return false;
  if (f.readers && !p.reader) return false;
  if (f.listeners && !p.listener) return false;
  if (f.hifz && !p.hifz) return false;
  if (f.tajweed && !p.tajweed) return false;
  if (f.language && p.language !== f.language) return false;
  if (f.registeredFrom && !(p.registeredAt && p.registeredAt >= new Date(`${f.registeredFrom}T00:00:00Z`))) return false;
  if (f.registeredTo && !(p.registeredAt && p.registeredAt <= new Date(`${f.registeredTo}T23:59:59Z`))) return false;
  if (f.subscription === 'subscribed' && !(p.consent && p.suppression !== 'unsubscribed')) return false;
  if (f.subscription === 'unsubscribed' && p.suppression !== 'unsubscribed') return false;
  if (f.subscription === 'not_recorded' && (p.consent || p.suppression === 'unsubscribed')) return false;
  if (f.subscription === 'daily' && !p.dailySubscriber) return false;
  return true;
}

const formatDate = (d: Date | null) =>
  d ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d) : '';

export function valuesFor(p: Person): VariableValues {
  return {
    first_name: p.name?.trim().split(/\s+/)[0] ?? '',
    full_name: p.name?.trim() ?? '',
    email: p.email,
    registration_date: formatDate(p.registeredAt),
    last_active_date: formatDate(p.lastActiveAt),
    reading_progress: p.readingProgress ?? '',
    hifz_progress: p.hifzProgress ?? '',
    continue_reading_url: p.continueUrl ?? `${publicSiteOrigin()}/surahs`,
    website_url: publicSiteOrigin(),
  };
}

@Injectable()
export class AudienceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: EmailSettingsService,
  ) {}

  private async status(emails?: string[]) {
    const where = emails ? { email: { in: emails } } : undefined;
    const [preferences, suppressions, subscribers] = await Promise.all([
      this.prisma.emailPreference.findMany({ where }),
      this.prisma.emailSuppression.findMany({ where }),
      this.prisma.dailySubscriber.findMany({ where }),
    ]);
    return {
      preferences: new Map(preferences.map((r) => [r.email, r])),
      suppressions: new Map(suppressions.map((r) => [r.email, r.reason])),
      // The daily-email unsubscribe link must keep blocking marketing mail too.
      subscribers: new Map(subscribers.map((r) => [r.email, r])),
    };
  }

  private contact(
    status: Awaited<ReturnType<AudienceService['status']>>,
    email: string,
    name: string | null,
    extra: Partial<Person> = {},
  ): Person {
    const preference = status.preferences.get(email);
    const daily = status.subscribers.get(email);
    return {
      userId: null,
      email,
      name,
      registeredAt: null,
      lastActiveAt: null,
      language: preference?.language ?? daily?.locale ?? null,
      consent: preference?.marketingConsent ?? false,
      dailySubscriber: daily?.status === 'confirmed',
      suppression: status.suppressions.get(email) ?? (daily?.status === 'unsubscribed' && !preference?.marketingConsent ? 'unsubscribed' : null),
      reader: false,
      listener: false,
      hifz: false,
      tajweed: false,
      readingProgress: null,
      continueUrl: null,
      hifzProgress: null,
      ...extra,
    };
  }

  /** Registered accounts with real activity data. Pass ids to limit the queries. */
  async people(userIds?: number[]): Promise<Person[]> {
    const scope = userIds ? { userId: { in: userIds } } : {};
    const [users, reading, hifz, progress, sessions, tajweed, goals] = await Promise.all([
      this.prisma.user.findMany({
        where: { email: { not: null }, ...(userIds ? { id: { in: userIds } } : {}) },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, email: true, name: true, createdAt: true, lastReadAyahNumber: true,
          lastReadSurah: { select: { number: true, nameSimple: true } },
        },
      }),
      this.prisma.readingHistory.groupBy({ by: ['userId'], where: scope, _max: { readAt: true } }),
      this.prisma.hifzAttempt.groupBy({ by: ['userId'], where: scope, _max: { createdAt: true }, _count: true, _avg: { accuracy: true } }),
      this.prisma.dailyProgress.groupBy({ by: ['userId'], where: scope, _max: { updatedAt: true } }),
      this.prisma.refreshToken.groupBy({ by: ['userId'], where: scope, _max: { createdAt: true } }),
      this.prisma.dailyProgress.findMany({ where: { ...scope, tajweedPracticed: true }, distinct: ['userId'], select: { userId: true } }),
      this.prisma.userDailyGoal.findMany({ where: { ...scope, isActive: true }, select: { userId: true, goalType: true } }),
    ]);
    const hifzPractice = await this.prisma.hifzAttempt.findMany({
      where: scope,
      distinct: ['userId', 'surahNumber', 'ayahNumber'],
      select: { userId: true, surahNumber: true, ayahNumber: true },
    });

    const status = await this.status();
    const readAt = new Map(reading.map((r) => [r.userId, r._max.readAt]));
    const hifzBy = new Map(hifz.map((r) => [r.userId, r]));
    const progressAt = new Map(progress.map((r) => [r.userId, r._max.updatedAt]));
    const sessionAt = new Map(sessions.map((r) => [r.userId, r._max.createdAt]));
    const ayahs = new Map<number, number>();
    for (const row of hifzPractice) ayahs.set(row.userId, (ayahs.get(row.userId) ?? 0) + 1);
    const tajweedIds = new Set([...tajweed.map((r) => r.userId), ...goals.filter((g) => g.goalType === 'tajweed_rule').map((g) => g.userId)]);
    const listenerIds = new Set(goals.filter((g) => g.goalType === 'listen').map((g) => g.userId));

    return users.map((u) => {
      const times = [readAt.get(u.id), hifzBy.get(u.id)?._max.createdAt, progressAt.get(u.id), sessionAt.get(u.id)]
        .filter((d): d is Date => d instanceof Date)
        .map((d) => d.getTime());
      const h = hifzBy.get(u.id);
      const surah = u.lastReadSurah;
      return this.contact(status, normalizeEmail(u.email!), u.name, {
        userId: u.id,
        registeredAt: u.createdAt,
        lastActiveAt: times.length ? new Date(Math.max(...times)) : null,
        reader: readAt.has(u.id) || surah != null,
        listener: listenerIds.has(u.id),
        hifz: h != null,
        tajweed: tajweedIds.has(u.id),
        readingProgress: surah ? `${surah.nameSimple}${u.lastReadAyahNumber ? `, ayah ${u.lastReadAyahNumber}` : ''}` : null,
        continueUrl: surah ? `${publicSiteOrigin()}/surah/${surah.number}` : null,
        hifzProgress: h ? `${ayahs.get(u.id) ?? 0} ayahs practised, ${Math.round(h._avg.accuracy ?? 0)}% average accuracy` : null,
      });
    });
  }

  /** Current status of any addresses (users or not). Used again just before sending. */
  async lookup(emails: string[]): Promise<Map<string, Person>> {
    const status = await this.status(emails);
    return new Map(emails.map((e) => [e, this.contact(status, e, null)]));
  }

  async list(params: { filters: AudienceFilters; page: number; limit: number; kind: string }) {
    const { delivery } = await this.settings.get();
    const all = await this.people();
    const found = all.filter((p) => matches(p, params.filters));
    const limit = Math.min(100, Math.max(1, params.limit));
    const pages = Math.max(1, Math.ceil(found.length / limit));
    const page = Math.min(pages, Math.max(1, params.page));
    return {
      rows: found.slice((page - 1) * limit, page * limit).map((p) => ({
        id: p.userId!,
        email: p.email,
        name: p.name,
        registeredAt: p.registeredAt,
        lastActiveAt: p.lastActiveAt,
        language: p.language,
        subscription: p.suppression === 'unsubscribed' ? 'unsubscribed' : p.consent ? 'subscribed' : 'not_recorded',
        dailySubscriber: p.dailySubscriber,
        suppression: p.suppression,
        eligibility: eligibility(p, params.kind, delivery.requireConsent),
      })),
      total: found.length,
      registered: all.length,
      page,
      pages,
      limit,
      languages: [...new Set(all.map((p) => p.language).filter(Boolean))].sort(),
      requireConsent: delivery.requireConsent,
      summary: this.summarize(found, found, params.kind, delivery.requireConsent),
    };
  }

  private summarize(matching: Person[], selected: Person[], kind: string, requireConsent: boolean): Summary {
    const out: Summary = {
      matching: matching.length,
      selected: selected.length,
      excluded: matching.length - selected.length,
      unsubscribed: 0,
      invalid: 0,
      suppressed: 0,
      noConsent: 0,
      eligible: 0,
    };
    for (const p of selected) {
      const e = eligibility(p, kind, requireConsent);
      out[e === 'no_consent' ? 'noConsent' : e] += 1;
    }
    return out;
  }

  /** The authoritative recipient list. Everything ineligible is removed here, on the server. */
  async resolve(spec: AudienceSpec, kind: 'marketing' | 'transactional'): Promise<{ recipients: Person[]; summary: Summary }> {
    const { delivery } = await this.settings.get();
    if (kind === 'transactional' && spec.mode !== 'selected') {
      throw new BadRequestException('Transactional email can only go to individually selected users.');
    }
    let matching: Person[] = [];
    let selected: Person[] = [];
    switch (spec.mode) {
      case 'import': {
        const list = await this.prisma.emailImportList.findUnique({ where: { id: spec.listId ?? 0 } });
        if (!list) throw new BadRequestException('Choose an imported list.');
        const contacts = list.contacts as { email: string; name?: string }[];
        const status = await this.status(contacts.map((c) => c.email));
        // The importing admin attested permission for this list; opt-outs still win.
        matching = contacts.map((c) => this.contact(status, c.email, c.name ?? null, { consent: true }));
        selected = matching;
        break;
      }
      case 'subscribers': {
        const rows = await this.prisma.dailySubscriber.findMany({ where: { status: 'confirmed' } });
        const status = await this.status(rows.map((r) => r.email));
        matching = rows.map((r) => this.contact(status, r.email, null, { consent: true }));
        selected = matching;
        break;
      }
      case 'selected': {
        const ids = [...new Set(spec.userIds ?? [])];
        matching = ids.length ? await this.people(ids) : [];
        selected = matching;
        break;
      }
      default: {
        let filters = spec.filters ?? {};
        if (spec.mode === 'segment') {
          const segment = await this.prisma.emailSegment.findUnique({ where: { id: spec.segmentId ?? 0 } });
          if (!segment) throw new BadRequestException('Choose a saved segment.');
          filters = segment.filters as AudienceFilters;
        }
        if (spec.mode === 'all') filters = {};
        matching = (await this.people()).filter((p) => matches(p, filters));
        const excluded = new Set(spec.mode === 'filter' || spec.mode === 'all' ? spec.excludeIds ?? [] : []);
        selected = matching.filter((p) => !excluded.has(p.userId!));
      }
    }
    const seen = new Set<string>();
    const recipients = selected.filter((p) => {
      if (eligibility(p, kind, delivery.requireConsent) !== 'eligible' || seen.has(p.email)) return false;
      seen.add(p.email);
      return true;
    });
    return { recipients, summary: this.summarize(matching, selected, kind, delivery.requireConsent) };
  }

  // ——— Segments and imported lists ———

  segments() {
    return this.prisma.emailSegment.findMany({ orderBy: { createdAt: 'desc' } });
  }

  createSegment(name: string, filters: AudienceFilters) {
    return this.prisma.emailSegment.create({ data: { name: name.trim().slice(0, 80), filters: filters as object } });
  }

  async deleteSegment(id: number) {
    await this.prisma.emailSegment.deleteMany({ where: { id } });
    return { ok: true };
  }

  async importLists() {
    const lists = await this.prisma.emailImportList.findMany({ orderBy: { createdAt: 'desc' } });
    return lists.map(({ contacts, ...rest }) => ({ ...rest, count: (contacts as unknown[]).length }));
  }

  async importContacts(actor: Actor, input: { name: string; consentNote: string; confirmed: boolean; rows: string }) {
    if (!input.confirmed) throw new BadRequestException('Confirm that these contacts gave permission to be emailed.');
    const contacts = new Map<string, { email: string; name?: string }>();
    let invalid = 0;
    let duplicates = 0;
    for (const line of input.rows.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const [first, ...rest] = line.split(/[,;\t]/);
      const email = normalizeEmail(first.replace(/^"|"$/g, ''));
      if (email === 'email') continue;
      if (!EMAIL_RE.test(email) || email.length > 254) invalid += 1;
      else if (contacts.has(email)) duplicates += 1;
      else contacts.set(email, { email, name: rest.join(' ').replace(/"/g, '').trim().slice(0, 120) || undefined });
    }
    if (!contacts.size) throw new BadRequestException('No valid email addresses found.');
    if (contacts.size > 5000) throw new BadRequestException('A list can hold at most 5,000 contacts.');
    const list = await this.prisma.emailImportList.create({
      data: {
        name: input.name.trim().slice(0, 80),
        consentNote: input.consentNote.trim().slice(0, 300),
        authorizedBy: actor.email ?? 'admin',
        contacts: [...contacts.values()],
      },
    });
    await this.settings.audit(actor, 'audience.import', list.id, { count: contacts.size });
    return { id: list.id, name: list.name, count: contacts.size, invalid, duplicates };
  }

  async deleteImportList(actor: Actor, id: number) {
    const removed = await this.prisma.emailImportList.deleteMany({ where: { id } });
    if (!removed.count) throw new NotFoundException('List not found');
    await this.settings.audit(actor, 'audience.import.delete', id);
    return { ok: true };
  }

  // ——— Consent and suppression ———

  async setConsent(
    actor: Actor,
    userIds: number[],
    consent: boolean,
    source: string,
    opts?: { allMatching?: boolean; filters?: AudienceFilters; excludeIds?: number[] },
  ) {
    if (consent && !source.trim()) throw new BadRequestException('Record where this consent was given.');
    let emails: string[] = [];
    if (opts?.allMatching) {
      const excluded = new Set(opts.excludeIds ?? []);
      const matched = (await this.people()).filter(
        (p) => matches(p, opts.filters ?? {}) && (p.userId == null || !excluded.has(p.userId)),
      );
      emails = [...new Set(matched.map((p) => normalizeEmail(p.email)))];
    } else {
      const users = userIds.length
        ? await this.prisma.user.findMany({ where: { id: { in: userIds }, email: { not: null } }, select: { email: true } })
        : [];
      emails = [...new Set(users.map((u) => normalizeEmail(u.email!)))];
    }
    for (const email of emails) {
      const data = { marketingConsent: consent, consentSource: source.trim().slice(0, 200) || null, consentAt: new Date() };
      await this.prisma.emailPreference.upsert({ where: { email }, create: { email, ...data }, update: data });
    }
    if (!consent && emails.length) {
      await this.prisma.emailMessage.updateMany({
        where: { email: { in: emails }, kind: 'marketing', status: 'queued' },
        data: { status: 'cancelled', lastError: 'Consent was withdrawn before sending.' },
      });
    }
    await this.settings.audit(actor, consent ? 'consent.grant' : 'consent.revoke', undefined, { count: emails.length, source });
    return { updated: emails.length };
  }

  async suppressions(q: string, page: number) {
    const where = q ? { email: { contains: q.toLowerCase() } } : {};
    const [items, total] = await Promise.all([
      this.prisma.emailSuppression.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * 50, take: 50 }),
      this.prisma.emailSuppression.count({ where }),
    ]);
    return { items, total, page, pages: Math.max(1, Math.ceil(total / 50)) };
  }

  async suppress(email: string, reason: 'unsubscribed' | 'bounced' | 'complaint' | 'manual', source: string) {
    const address = normalizeEmail(email);
    if (!EMAIL_RE.test(address)) throw new BadRequestException('Invalid email address.');
    const existing = await this.prisma.emailSuppression.findUnique({ where: { email: address } });
    // An opt-out must not weaken a bounce or complaint block.
    if (existing && reason === 'unsubscribed' && existing.reason !== 'manual') return existing;
    return this.prisma.emailSuppression.upsert({
      where: { email: address },
      create: { email: address, reason, source },
      update: { reason, source },
    });
  }

  async unsuppress(actor: Actor, id: number) {
    const row = await this.prisma.emailSuppression.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Entry not found');
    await this.prisma.emailSuppression.delete({ where: { id } });
    await this.settings.audit(actor, 'suppression.remove', row.email, { reason: row.reason });
    return { ok: true };
  }
}
