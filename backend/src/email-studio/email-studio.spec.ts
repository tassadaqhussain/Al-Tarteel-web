import { NodeCryptoProvider } from '../crypto/crypto-provider';
import { KeyManager } from '../crypto/key-manager';
import { eligibility, matches, Person } from './audience.service';
import { isDue } from './automations.service';
import { designProblems, legacyDesign, normalizeDesign } from './content/design';
import { DEFAULT_BRANDING, personalize, renderEmail, direction } from './content/render';
import { sanitizeHtml, safeUrl } from './content/sanitize';
import { fillVariables, usedVariables } from './content/variables';
import { backoffMs, classifyFailure } from './delivery.service';
import { totals } from './reports.service';
import { SameOriginGuard } from './origin.guard';
import { EmailSettingsService } from './settings.service';
import { STARTER_MAIL_TEMPLATES, EMAIL_LAYOUTS } from '../mail/user-email.template';

const person: Person = {
  userId: 1, email: 'amina@localhost.test', name: 'Amina', registeredAt: new Date('2026-12-01'), lastActiveAt: null,
  language: null, consent: false, dailySubscriber: false, suppression: null, reader: false, listener: false,
  hifz: false, tajweed: false, readingProgress: null, continueUrl: null, hifzProgress: null,
};

describe('sanitizeHtml', () => {
  it.each([
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '<a href="javascript:alert(1)">x</a>',
    '<a href="jav&#x09;ascript:alert(1)">x</a>',
    '<a href="javascript&colon;alert(1)">x</a>',
    '<svg><script>alert(1)</script></svg>',
    '<iframe srcdoc="<script>1</script>"></iframe>',
    '<div style="background:url(javascript:1)">x</div>',
    '<p title="a>b" onclick="evil()">x</p>',
    '<<script>script>alert(1)',
    '<!--><script>alert(1)</script>-->',
    '<style>*{x:1}</style>',
    '<form action="https://evil.example"><input></form>',
  ])('neutralizes %s', (input) => {
    const out = sanitizeHtml(input);
    expect(out).not.toMatch(/<script|<svg|<iframe|<form|<style|<input|\son\w+=|javascript:|url\(/i);
  });

  it('keeps editor formatting and closes tags', () => {
    expect(sanitizeHtml('<p><strong>Hi <em>there</p>')).toBe('<p><strong>Hi <em>there</em></strong></p>');
    expect(sanitizeHtml('<font color="#ff0000">a</font> &amp; b < c')).toBe('<font color="#ff0000">a</font> &amp; b &lt; c');
  });

  it('allows only safe link targets', () => {
    expect(safeUrl('https://quranpilot.com/a?b=1')).toBe('https://quranpilot.com/a?b=1');
    expect(safeUrl('{{continue_reading_url}}')).toBe('{{continue_reading_url}}');
    expect(safeUrl('data:text/html,x')).toBeNull();
    expect(safeUrl('//evil.example')).toBeNull();
    expect(safeUrl('mailto:a@b.co', { image: true })).toBeNull();
  });
});

describe('personalization', () => {
  it('uses fallbacks, never expands values, and escapes them', () => {
    expect(fillVariables('Hi {{first_name|friend}}', {})).toBe('Hi friend');
    expect(fillVariables('Hi {{first_name}}', {})).toBe('Hi there');
    expect(fillVariables('{{full_name}}', { full_name: '{{email}}', email: 'secret' })).toBe('{{email}}');
  });

  it('reports unknown and unbalanced variables', () => {
    expect(usedVariables('{{password}} {{email}}')).toEqual({ used: ['email'], unknown: ['password'], malformed: false });
    expect(usedVariables('{{first_name').malformed).toBe(true);
  });

  it('keeps each recipient’s values to their own message', () => {
    const design = legacyDesign({ layout: 'classic', body: 'Hello {{full_name}}', ctaLabel: 'Go', ctaUrl: 'https://quranpilot.com' });
    const base = renderEmail({ design, subject: 'S {{first_name}}', preheader: '', language: 'en', kind: 'marketing', branding: DEFAULT_BRANDING });
    const a = personalize(base, { first_name: 'Amina', full_name: '<b>Amina</b>\r\nBcc: x@y.z' }, { unsubscribe: 'https://u/a', preferences: 'https://p/a' });
    const b = personalize(base, { first_name: 'Bilal\r\nBcc: x@y.z', full_name: 'Bilal' }, { unsubscribe: 'https://u/b', preferences: 'https://p/b' });
    expect(a.html).toContain('&lt;b&gt;Amina&lt;/b&gt;');
    expect(a.html).toContain('https://u/a');
    expect(a.html).not.toMatch(/Bilal|u\/b/);
    expect(b.subject).not.toMatch(/[\r\n]/);
  });
});

describe('rendering', () => {
  it.each([...EMAIL_LAYOUTS, 'branded' as const])('renders layout %s with a footer', (layout) => {
    const design = { ...legacyDesign({ layout: 'classic', body: 'Body text' }), layout };
    const { html } = renderEmail({ design, subject: 'Subject', preheader: '', language: 'ur', kind: 'marketing', branding: DEFAULT_BRANDING });
    expect(html).toContain('Body text');
    expect(html).toContain('%%unsubscribe%%');
    expect(html).toContain('<html lang="ur" dir="rtl">');
    expect(html).not.toContain('<!--qp-footer-->');
  });

  it('omits unsubscribe from transactional mail', () => {
    const design = legacyDesign(STARTER_MAIL_TEMPLATES[0]);
    const { html } = renderEmail({ design, subject: 'x', preheader: '', language: 'en', kind: 'transactional', branding: DEFAULT_BRANDING });
    expect(html).not.toContain('%%unsubscribe%%');
  });

  it('detects direction from the first strong letter', () => {
    expect(direction('السلام عليكم')).toBe('rtl');
    expect(direction('{{first_name}} سلام')).toBe('rtl');
    expect(direction('Hello سلام', 'ar')).toBe('ltr');
  });
});

describe('design validation', () => {
  const html = { blocks: [{ id: 'x', type: 'html', props: { html: '<div>raw</div>' } }] };

  it('limits custom HTML to authorized admins but keeps what is already there', () => {
    expect(() => normalizeDesign(html, { allowHtml: false })).toThrow(/authorized/);
    const saved = normalizeDesign(html, { allowHtml: true });
    expect(normalizeDesign(saved, { allowHtml: false, previous: saved }).blocks).toHaveLength(1);
  });

  it('rejects unknown blocks and flags incomplete ones', () => {
    expect(() => normalizeDesign({ blocks: [{ type: 'video' }] }, { allowHtml: false })).toThrow(/Unknown/);
    const design = normalizeDesign({ blocks: [{ type: 'button', props: { label: 'Go', url: 'javascript:1' } }] }, { allowHtml: false });
    expect(designProblems(design).links).toHaveLength(1);
  });
});

describe('eligibility', () => {
  it('never assumes marketing consent', () => {
    expect(eligibility(person, 'marketing', true)).toBe('no_consent');
    expect(eligibility({ ...person, consent: true }, 'marketing', true)).toBe('eligible');
  });
  it('separates opt-outs from hard blocks', () => {
    expect(eligibility({ ...person, consent: true, suppression: 'unsubscribed' }, 'marketing', true)).toBe('unsubscribed');
    expect(eligibility({ ...person, suppression: 'unsubscribed' }, 'transactional', true)).toBe('eligible');
    expect(eligibility({ ...person, suppression: 'bounced' }, 'transactional', true)).toBe('suppressed');
    expect(eligibility({ ...person, email: 'broken' }, 'transactional', true)).toBe('invalid');
  });
  it('filters on real activity', () => {
    expect(matches(person, { activity: 'inactive' })).toBe(true);
    expect(matches(person, { readers: true })).toBe(false);
  });
});

describe('delivery rules', () => {
  it('treats only a rejected recipient as a bounce', () => {
    expect(classifyFailure(550, 'RCPT TO')).toBe('bounce');
    expect(classifyFailure(550, 'MAIL FROM')).toBe('permanent');
    expect(classifyFailure(535, 'AUTH PLAIN')).toBe('transient');
    expect(classifyFailure(451, 'RCPT TO')).toBe('transient');
    expect(classifyFailure(undefined)).toBe('transient');
  });
  it('backs off exponentially with a cap', () => {
    expect([1, 2, 3].map(backoffMs)).toEqual([60_000, 240_000, 960_000]);
    expect(backoffMs(20)).toBe(6 * 3_600_000);
  });
  it('does not invent metrics that nothing measured', () => {
    const t = totals([{ status: 'accepted', createdAt: new Date(), openedAt: null, clickedAt: null, unsubscribedAt: null }], { opens: false, clicks: false });
    expect(t).toMatchObject({ accepted: 1, deliveryRate: null, openRate: null, clickRate: null });
  });
  it('schedules automations in UTC, once per day', () => {
    const monday = new Date('2026-12-07T10:00:00Z');
    expect(isDue('weekly', { dayOfWeek: 1, hourUtc: 9 }, null, monday)).toBe(true);
    expect(isDue('weekly', { dayOfWeek: 1, hourUtc: 11 }, null, monday)).toBe(false);
    expect(isDue('weekly', { dayOfWeek: 1, hourUtc: 9 }, new Date('2026-12-07T09:01:00Z'), monday)).toBe(false);
    expect(isDue('window', { startDate: '', endDate: '' }, null, monday)).toBe(false);
  });
});

describe('signed links and CSRF', () => {
  const settings = new EmailSettingsService(
    {} as never,
    new NodeCryptoProvider(new KeyManager({ JWT_SECRET: 'unit-test-secret-0123456789abcdef' })),
  );

  it('rejects altered or wrong-purpose tokens', () => {
    const token = settings.token({ t: 'u', e: 'a@b.co' });
    expect(settings.readToken(token, 'u')).toMatchObject({ e: 'a@b.co' });
    expect(settings.readToken(token, 'c')).toBeNull();
    const [, signature] = token.split('.');
    const forged = Buffer.from(JSON.stringify({ t: 'u', e: 'other@b.co' })).toString('base64url');
    expect(settings.readToken(`${forged}.${signature}`, 'u')).toBeNull();
  });

  it('refuses cross-site writes', () => {
    const run = (method: string, origin?: string) =>
      new SameOriginGuard().canActivate({ switchToHttp: () => ({ getRequest: () => ({ method, headers: { origin } }) }) } as never);
    expect(() => run('POST', 'https://evil.example')).toThrow();
    expect(run('GET', 'https://evil.example')).toBe(true);
    expect(run('POST')).toBe(true);
  });
});
