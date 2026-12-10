/**
 * Turns a design into email-client-safe inline HTML. Classic layouts reuse the
 * existing renderer; "branded" uses the global branding shell. Variables stay
 * as placeholders until `personalize` fills them for one recipient.
 */
import {
  DEFAULT_BRAND,
  FOOTER_SLOT,
  escapeHtml,
  publicSiteOrigin,
  renderUserEmailHtml,
  resolveCtaUrl,
} from '../../mail/user-email.template';
import { Block, BlockStyle, EmailDesign, designText } from './design';
import { fillVariables, VariableValues } from './variables';

export type Branding = {
  name: string;
  tagline: string;
  logoUrl: string;
  headerColor: string;
  ctaColor: string;
  accentColor: string;
  pattern: boolean;
  websiteUrl: string;
  contactEmail: string;
  privacyUrl: string;
  footerText: string;
  social: Record<string, string>;
};

export const DEFAULT_BRANDING: Branding = {
  name: DEFAULT_BRAND.name,
  tagline: DEFAULT_BRAND.tagline,
  logoUrl: DEFAULT_BRAND.logoUrl,
  headerColor: '#103C32',
  ctaColor: '#08664F',
  accentColor: '#B39A62',
  pattern: false,
  websiteUrl: 'https://quranpilot.com',
  contactEmail: '',
  privacyUrl: 'https://quranpilot.com/privacy',
  footerText: '',
  social: {},
};

export type RenderInput = {
  design: EmailDesign;
  subject: string;
  preheader: string;
  language: string;
  kind: 'marketing' | 'transactional';
  branding: Branding;
};

const RTL_LANGUAGES = new Set(['ar', 'ur', 'ps', 'fa', 'he']);
const FONT_STACK: Record<string, string> = {
  georgia: "Georgia,'Times New Roman',serif",
  arial: 'Arial,Helvetica,sans-serif',
  verdana: 'Verdana,Geneva,sans-serif',
  tahoma: 'Tahoma,Geneva,sans-serif',
  trebuchet: "'Trebuchet MS',Tahoma,sans-serif",
  times: "'Times New Roman',Times,serif",
  system: "-apple-system,'Segoe UI',Roboto,Arial,sans-serif",
};
const ARABIC_FONT = "'Amiri','Scheherazade New','Traditional Arabic',serif";

/** Direction of the first strong letter; used so mixed-language emails read correctly. */
export function direction(text: string, language = 'en'): 'rtl' | 'ltr' {
  const first = /[A-Za-zÀ-ɏ֐-ࣿיִ-ﻼ]/.exec(
    text.replace(/<[^>]*>/g, ' ').replace(/\{\{[^{}]*\}\}/g, ' '),
  );
  if (!first) return RTL_LANGUAGES.has(language) ? 'rtl' : 'ltr';
  return /[֐-ࣿיִ-ﻼ]/.test(first[0]) ? 'rtl' : 'ltr';
}

function textStyle(s: BlockStyle, defaults: { size: number; color: string; weight?: number; line?: number }): string {
  return [
    `font-family:${FONT_STACK[s.fontFamily ?? 'georgia']}`,
    `font-size:${s.fontSize ?? defaults.size}px`,
    `font-weight:${s.fontWeight ?? defaults.weight ?? 400}`,
    `color:${s.color ?? defaults.color}`,
    `line-height:${s.lineHeight ?? defaults.line ?? 1.65}`,
  ].join(';');
}

/** Rich-text tags get explicit spacing so Outlook and Gmail agree. */
function styleRich(html: string, linkColor: string): string {
  return html
    .replace(/<(p|ul|ol)(?![^>]*\sstyle=)/g, '<$1 style="margin:0 0 14px"')
    .replace(/<(h1|h2|h3|h4)(?![^>]*\sstyle=)/g, '<$1 style="margin:0 0 12px;line-height:1.3"')
    .replace(/<a(?![^>]*\sstyle=)(\s)/g, `<a style="color:${linkColor}"$1`)
    .replace(/<img(?![^>]*\sstyle=)(\s)/g, '<img style="max-width:100%;height:auto;border:0"$1');
}

function renderBlock(block: Block, input: RenderInput): string {
  const { props: p, style: s } = block;
  const brand = input.branding;
  const body = textStyle(s, { size: 16, color: '#1f2937' });
  switch (block.type) {
    case 'heading': {
      const size = p.level === 1 ? 28 : p.level === 3 ? 18 : 22;
      return `<h${p.level} style="margin:0 0 12px;${textStyle(s, { size, color: '#17232F', weight: 700, line: 1.3 })}">${escapeHtml(p.text)}</h${p.level}>`;
    }
    case 'paragraph':
    case 'html':
      return `<div style="${body}">${styleRich(p.html, brand.ctaColor)}</div>`;
    case 'image': {
      if (!p.src) return '';
      const width = Math.round(((input.design.contentWidth - 56) * (s.width ?? 100)) / 100);
      const img = `<img src="${escapeHtml(p.src)}" width="${width}" alt="${escapeHtml(p.alt)}" style="display:inline-block;width:100%;max-width:${width}px;height:auto;border:0;border-radius:${s.radius ?? 0}px"/>`;
      return p.href ? `<a href="${escapeHtml(p.href)}">${img}</a>` : img;
    }
    case 'button': {
      if (!p.label) return '';
      const bg = s.buttonColor ?? brand.ctaColor;
      const align = s.align ?? 'left';
      return `<table role="presentation" align="${align}" cellpadding="0" cellspacing="0" style="margin:8px ${align === 'left' ? '0' : 'auto'} 8px ${align === 'right' || align === 'center' ? 'auto' : '0'}"><tr><td align="center" bgcolor="${bg}" style="background:${bg};border-radius:${s.radius ?? 8}px"><a href="${escapeHtml(resolveCtaUrl(p.url))}" style="display:inline-block;padding:13px 26px;font-family:${FONT_STACK[s.fontFamily ?? 'georgia']};font-size:${s.fontSize ?? 15}px;font-weight:bold;color:${s.buttonTextColor ?? '#ffffff'};text-decoration:none">${escapeHtml(p.label)}</a></td></tr></table><div style="clear:both;font-size:0;line-height:0">&nbsp;</div>`;
    }
    case 'divider':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="border-top:1px solid ${s.color ?? '#E2E8E5'};font-size:0;line-height:0">&nbsp;</td></tr></table>`;
    case 'spacer':
      return `<div style="height:${p.height}px;line-height:${p.height}px;font-size:0">&nbsp;</div>`;
    case 'verse':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr><td style="background:${s.background ?? '#F7F5EE'};border-top:2px solid ${brand.accentColor};padding:20px;text-align:center"><p dir="rtl" lang="ar" style="margin:0 0 12px;font-family:${ARABIC_FONT};font-size:${s.fontSize ?? 26}px;line-height:2;color:${s.color ?? '#103C32'}">${escapeHtml(p.arabic)}</p>${p.translation ? `<p dir="${direction(p.translation)}" style="margin:0 0 10px;font-family:${FONT_STACK.georgia};font-size:15px;line-height:1.65;color:#334155">${escapeHtml(p.translation)}</p>` : ''}<p style="margin:0;font-size:12px;color:#64748B;font-family:${FONT_STACK.arial}">${escapeHtml(p.reference)}</p></td></tr></table>`;
    case 'hadith':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr><td style="border-left:3px solid ${brand.accentColor};padding:6px 16px">${p.arabic ? `<p dir="rtl" lang="ar" style="margin:0 0 8px;font-family:${ARABIC_FONT};font-size:20px;line-height:1.9;color:#103C32">${escapeHtml(p.arabic)}</p>` : ''}<p dir="${direction(p.text, input.language)}" style="margin:0 0 6px;${body}">${escapeHtml(p.text)}</p><p style="margin:0;font-size:12px;color:#64748B;font-family:${FONT_STACK.arial}">${escapeHtml(p.source)}</p></td></tr></table>`;
    case 'features':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${p.items
        .map(
          (i: any) =>
            `<tr><td width="20" valign="top" style="color:${brand.accentColor};font-size:16px;line-height:1.5;padding:0 0 10px">&#9670;</td><td style="padding:0 0 10px;${body}"><strong>${escapeHtml(i.title)}</strong><br/>${escapeHtml(i.text)}</td></tr>`,
        )
        .join('')}</table>`;
    case 'social':
      return `<p style="margin:0 0 12px;${textStyle(s, { size: 13, color: '#64748B' })}">${p.links
        .filter((l: any) => l.url && l.label)
        .map((l: any) => `<a href="${escapeHtml(l.url)}" style="color:${brand.ctaColor};text-decoration:none">${escapeHtml(l.label)}</a>`)
        .join(' &nbsp;·&nbsp; ')}</p>`;
    case 'header':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr><td style="background:${s.background ?? brand.headerColor};padding:22px;text-align:${s.align ?? 'center'};border-radius:${s.radius ?? 8}px"><p style="margin:0;font-family:${FONT_STACK.georgia};font-size:${s.fontSize ?? 22}px;font-weight:bold;color:${s.color ?? '#ffffff'}">${escapeHtml(p.title)}</p>${p.subtitle ? `<p style="margin:6px 0 0;font-size:13px;color:#d1fae5;font-family:${FONT_STACK.arial}">${escapeHtml(p.subtitle)}</p>` : ''}</td></tr></table>`;
    case 'footer':
      return `<p style="margin:0;${textStyle(s, { size: 12, color: '#64748B' })}">${escapeHtml(p.text).replace(/\n/g, '<br/>')}</p>`;
    case 'columns': {
      const width = Math.floor((input.design.contentWidth - 56) / 2);
      const column = (html: string) =>
        `<div style="display:inline-block;width:100%;max-width:${width}px;vertical-align:top"><div style="padding:0 6px;${body}">${styleRich(html, brand.ctaColor)}</div></div>`;
      return `<div style="font-size:0;text-align:left"><!--[if mso]><table role="presentation" width="100%"><tr><td width="${width}" valign="top"><![endif]-->${column(p.left)}<!--[if mso]></td><td width="${width}" valign="top"><![endif]-->${column(p.right)}<!--[if mso]></td></tr></table><![endif]--></div>`;
    }
    default:
      return '';
  }
}

export function renderBlocks(input: RenderInput): string {
  return input.design.blocks
    .map((block) => {
      const html = renderBlock(block, input);
      if (!html) return '';
      const p = block.props;
      const s = block.style;
      const dir = direction(`${p.text ?? ''}${p.html ?? ''}${p.left ?? ''}${p.title ?? ''}${p.label ?? ''}`, input.language);
      const own = ['verse', 'header'].includes(block.type);
      const box = [
        `margin:${s.margin ?? 0}px 0`,
        `padding:${s.padding ?? 0}px 0`,
        `text-align:${s.align ?? (dir === 'rtl' ? 'right' : 'left')}`,
        !own && s.background ? `background:${s.background}` : '',
      ];
      return `<div dir="${dir}" style="${box.filter(Boolean).join(';')}">${html}</div>`;
    })
    .join('\n');
}

function brandedShell(input: RenderInput, content: string): string {
  const b = input.branding;
  const width = input.design.contentWidth;
  const preheader = escapeHtml(input.preheader || designText(input.design).replace(/\s+/g, ' ').slice(0, 110));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta http-equiv="x-ua-compatible" content="ie=edge"/>
<title>${escapeHtml(input.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#F5F7F8">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F7F8"><tr><td align="center" style="padding:24px 12px">
<!--[if mso]><table role="presentation" width="${width}"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:${width}px;background:#ffffff;border-collapse:collapse">
<tr><td style="background:${b.headerColor};padding:20px 28px;text-align:left">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:12px;vertical-align:middle"><img src="${escapeHtml(b.logoUrl)}" width="36" height="36" alt="${escapeHtml(b.name)}" style="display:block;width:36px;height:36px;border:0;background:#ffffff;border-radius:6px"/></td>
<td style="vertical-align:middle;font-family:Georgia,'Times New Roman',serif"><div style="font-size:19px;font-weight:bold;color:#ffffff">${escapeHtml(b.name)}</div><div style="font-size:12px;color:#d1fae5;padding-top:2px">${escapeHtml(b.tagline)}</div></td>
</tr></table>
</td></tr>
${b.pattern ? `<tr><td style="background:${b.headerColor};padding:0 28px 8px;text-align:center;font-size:9px;letter-spacing:10px;color:${b.accentColor}">&#9671;&#9670;&#9671;&#9670;&#9671;&#9670;&#9671;&#9670;&#9671;&#9670;&#9671;</td></tr>` : ''}
<tr><td style="height:3px;line-height:3px;font-size:0;background:${b.accentColor}">&nbsp;</td></tr>
<tr><td style="padding:28px">
${content}
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
${FOOTER_SLOT}
</td></tr></table>
</body>
</html>`;
}

/** Preferences and unsubscribe links are added by the system and cannot be removed from marketing mail. */
function complianceFooter(input: RenderInput): string {
  const b = input.branding;
  const link = (href: string, label: string) =>
    `<a href="${href}" style="color:${b.ctaColor};text-decoration:underline">${label}</a>`;
  const links = [link(escapeHtml(b.websiteUrl), escapeHtml(b.websiteUrl.replace(/^https?:\/\//, '')))];
  for (const [name, href] of Object.entries(b.social)) {
    if (href) links.push(link(escapeHtml(href), escapeHtml(name[0].toUpperCase() + name.slice(1))));
  }
  if (b.contactEmail) links.push(link(`mailto:${escapeHtml(b.contactEmail)}`, 'Contact'));
  if (b.privacyUrl) links.push(link(escapeHtml(b.privacyUrl), 'Privacy'));
  const reason =
    input.kind === 'marketing'
      ? `You receive this because you agreed to emails from ${escapeHtml(b.name)}. ${link('%%preferences%%', 'Email preferences')} · ${link('%%unsubscribe%%', 'Unsubscribe')}`
      : `This is a service message about your ${escapeHtml(b.name)} account.`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:${input.design.contentWidth}px"><tr><td align="center" style="padding:18px 12px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:#64748B">
<div>${links.join(' &nbsp;·&nbsp; ')}</div>
<div>${reason}</div>
${b.footerText ? `<div>${escapeHtml(b.footerText)}</div>` : ''}
<div>© ${new Date().getFullYear()} ${escapeHtml(b.name)}</div>
</td></tr></table>`;
}

export function renderEmail(input: RenderInput): { subject: string; html: string; text: string } {
  const blocks = renderBlocks(input);
  const shell =
    input.design.layout === 'branded'
      ? brandedShell(input, blocks)
      : renderUserEmailHtml({
          name: '{{first_name|there}}',
          subject: input.subject,
          body: designText(input.design),
          bodyHtml: blocks,
          preheader: input.preheader,
          layout: input.design.layout,
          brand: input.branding,
        });
  const dir = RTL_LANGUAGES.has(input.language) ? 'rtl' : 'ltr';
  const html = shell
    .replace('<html lang="en">', `<html lang="${escapeHtml(input.language)}" dir="${dir}">`)
    .replace(FOOTER_SLOT, () => complianceFooter(input));
  const text = [
    designText(input.design),
    '',
    `— ${input.branding.name}`,
    input.branding.websiteUrl,
    input.kind === 'marketing' ? 'Email preferences: %%preferences%%\nUnsubscribe: %%unsubscribe%%' : '',
  ]
    .join('\n')
    .trim();
  return { subject: input.subject, html, text };
}

/** Fills one recipient's values. The result belongs to that recipient only. */
export function personalize(
  rendered: { subject: string; html: string; text: string },
  values: VariableValues,
  links: { unsubscribe: string; preferences: string },
): { subject: string; html: string; text: string } {
  const all: VariableValues = {
    website_url: publicSiteOrigin(),
    ...values,
    unsubscribe_url: links.unsubscribe,
  };
  const system = (v: string, escape: (s: string) => string) =>
    v.replace(/%%unsubscribe%%/g, () => escape(links.unsubscribe)).replace(/%%preferences%%/g, () => escape(links.preferences));
  const plain = (s: string) => s;
  return {
    // Line breaks would let a stored name add headers.
    subject: fillVariables(rendered.subject, all).replace(/[\r\n]+/g, ' ').slice(0, 300),
    html: system(fillVariables(rendered.html, all, escapeHtml), escapeHtml),
    text: system(fillVariables(rendered.text, all), plain),
  };
}
