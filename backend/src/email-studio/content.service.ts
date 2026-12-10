import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { MailTemplate, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { STARTER_MAIL_TEMPLATES } from '../mail/user-email.template';
import { designText, EmailDesign, legacyDesign, normalizeDesign } from './content/design';
import { personalize, renderEmail, RenderInput } from './content/render';
import { sampleValues, VariableValues } from './content/variables';
import { Actor, EmailSettingsService } from './settings.service';

export const CATEGORIES = [
  'welcome', 'newsletter', 'announcement', 'reading_reminder', 'hifz_reminder', 'tajweed_reminder', 'islamic_event',
  'product_update', 'transactional', 'custom',
] as const;
export const kindOf = (category: string): 'marketing' | 'transactional' =>
  category === 'transactional' ? 'transactional' : 'marketing';

const STARTER_CATEGORY: Record<string, string> = {
  Welcome: 'welcome',
  'Keep reading': 'reading_reminder',
  'What is new': 'product_update',
  'A note': 'custom',
  'Tajweed practice': 'tajweed_reminder',
  'Hifz check-in': 'hifz_reminder',
  'Learning plan': 'newsletter',
  'Weekly digest': 'newsletter',
  'Thank you': 'custom',
  'Share QuranPilot': 'announcement',
  'Quran in a year': 'islamic_event',
  'Feedback thanks': 'custom',
};

export type TemplateInput = {
  name: string;
  category: string;
  language: string;
  subject: string;
  preheader?: string;
  design: unknown;
};

const stripMarkup = (v: string) => v.replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '').replace(/<[^>]+>/g, '').trim();

@Injectable()
export class EmailContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: EmailSettingsService,
  ) {}

  /**
   * Validates a design and re-reads every Quran verse from the database, so
   * Quran text and translations are never taken from the client.
   */
  async prepare(input: unknown, actor: Actor, previous?: EmailDesign | null): Promise<EmailDesign> {
    const design = normalizeDesign(input, { allowHtml: this.settings.canUseCustomHtml(actor), previous });
    for (const block of design.blocks) {
      if (block.type !== 'verse') continue;
      Object.assign(block.props, await this.verse(block.props.surah, block.props.ayah, block.props.translator));
    }
    return design;
  }

  async verse(surah: number, ayah: number, translator?: string) {
    const row = await this.prisma.ayah.findFirst({
      where: { number: ayah, surah: { number: surah } },
      select: {
        textUthmani: true,
        surah: { select: { nameSimple: true } },
        translations: {
          where: translator ? { translator: { slug: translator } } : { translator: { languageCode: 'en' } },
          orderBy: { translatorId: 'asc' },
          take: 1,
          select: { text: true, translator: { select: { name: true, slug: true } } },
        },
      },
    });
    if (!row) return { surah, ayah, arabic: '', translation: '', translator: '', reference: '' };
    const t = row.translations[0];
    return {
      surah,
      ayah,
      arabic: row.textUthmani,
      translation: t ? stripMarkup(t.text) : '',
      translator: t?.translator.slug ?? '',
      reference: `${row.surah.nameSimple} ${surah}:${ayah}${t ? ` — ${t.translator.name}` : ''}`,
    };
  }

  translators() {
    return this.prisma.translator.findMany({ orderBy: [{ languageCode: 'asc' }, { name: 'asc' }], select: { slug: true, name: true, languageCode: true } });
  }

  async preview(input: Omit<RenderInput, 'branding'> & { values?: VariableValues; branding?: RenderInput['branding'] }) {
    const branding = input.branding ?? (await this.settings.get()).branding;
    return personalize(renderEmail({ ...input, branding }), input.values ?? sampleValues(), {
      unsubscribe: 'https://quranpilot.com/unsubscribe-preview',
      preferences: 'https://quranpilot.com/preferences-preview',
    });
  }

  // ——— Templates ———

  designOf(row: MailTemplate): EmailDesign {
    return (row.design as EmailDesign | null) ?? legacyDesign(row);
  }

  private async seedStarters() {
    const { seeded } = await this.settings.get();
    const pending = STARTER_MAIL_TEMPLATES.filter((t) => !seeded.includes(t.name));
    if (!pending.length) return;
    const existing = new Set((await this.prisma.mailTemplate.findMany({ select: { name: true } })).map((t) => t.name));
    for (const starter of pending) {
      const category = STARTER_CATEGORY[starter.name] ?? 'custom';
      if (!existing.has(starter.name)) {
        await this.prisma.mailTemplate.create({ data: { ...starter, category } });
      } else {
        await this.prisma.mailTemplate.updateMany({ where: { name: starter.name, category: 'custom' }, data: { category } });
      }
    }
    await this.settings.save('seeded', [...seeded, ...pending.map((t) => t.name)]);
  }

  private async view(row: MailTemplate) {
    const design = this.designOf(row);
    const rendered = await this.preview({
      design,
      subject: row.subject,
      preheader: row.preheader ?? '',
      language: row.language,
      kind: kindOf(row.category),
    });
    return {
      id: row.id,
      name: row.name,
      category: row.category,
      language: row.language,
      subject: row.subject,
      preheader: row.preheader ?? '',
      design,
      updatedAt: row.updatedAt,
      previewHtml: rendered.html,
    };
  }

  async templates() {
    await this.seedStarters();
    const rows = await this.prisma.mailTemplate.findMany({ orderBy: { updatedAt: 'desc' } });
    return Promise.all(rows.map((r) => this.view(r)));
  }

  async template(id: number) {
    const row = await this.prisma.mailTemplate.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Email template not found');
    return this.view(row);
  }

  private async data(input: TemplateInput, actor: Actor, previous?: EmailDesign | null) {
    const design = await this.prepare(input.design, actor, previous);
    const button = design.blocks.find((b) => b.type === 'button');
    if (!input.name.trim() || !input.subject.trim()) throw new BadRequestException('A template needs a name and a subject.');
    return {
      name: input.name.trim().slice(0, 80),
      category: input.category,
      language: input.language,
      subject: input.subject.replace(/[\r\n]+/g, ' ').trim().slice(0, 200),
      preheader: input.preheader?.replace(/[\r\n]+/g, ' ').trim().slice(0, 200) || null,
      layout: design.layout,
      design: design as unknown as Prisma.InputJsonValue,
      // Plain-text mirror for the original columns.
      body: designText(design).slice(0, 8000),
      ctaLabel: String(button?.props.label ?? '').slice(0, 60),
      ctaUrl: String(button?.props.url ?? '').slice(0, 500),
    };
  }

  async createTemplate(input: TemplateInput, actor: Actor) {
    const row = await this.prisma.mailTemplate.create({ data: await this.data(input, actor) });
    await this.settings.audit(actor, 'template.create', row.id);
    return this.view(row);
  }

  async updateTemplate(id: number, input: TemplateInput, actor: Actor) {
    const existing = await this.prisma.mailTemplate.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Email template not found');
    const row = await this.prisma.mailTemplate.update({ where: { id }, data: await this.data(input, actor, this.designOf(existing)) });
    await this.settings.audit(actor, 'template.update', id);
    return this.view(row);
  }

  async duplicateTemplate(id: number, actor: Actor) {
    const row = await this.prisma.mailTemplate.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Email template not found');
    const { id: _id, createdAt: _c, updatedAt: _u, design, ...rest } = row;
    const copy = await this.prisma.mailTemplate.create({
      data: { ...rest, design: (design ?? undefined) as Prisma.InputJsonValue | undefined, name: `${row.name} (copy)`.slice(0, 80) },
    });
    await this.settings.audit(actor, 'template.duplicate', copy.id, { from: id });
    return this.view(copy);
  }

  async deleteTemplate(id: number, actor: Actor) {
    const removed = await this.prisma.mailTemplate.deleteMany({ where: { id } });
    if (!removed.count) throw new NotFoundException('Email template not found');
    await this.settings.audit(actor, 'template.delete', id);
    return { ok: true };
  }
}
