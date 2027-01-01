import { api, type AdminMailSettings } from '@/lib/api';

export type BlockType =
  | 'heading' | 'paragraph' | 'image' | 'button' | 'divider' | 'spacer' | 'verse' | 'hadith' | 'features' | 'social'
  | 'header' | 'footer' | 'columns' | 'html';

export type BlockStyle = {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  background?: string;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  padding?: number;
  margin?: number;
  radius?: number;
  buttonColor?: string;
  buttonTextColor?: string;
  width?: number;
};

export type Block = { id: string; type: BlockType; props: Record<string, any>; style: BlockStyle };
export type EmailDesign = { version: 1; layout: string; contentWidth: number; blocks: Block[] };
export type Rendered = { subject: string; html: string; text: string };

export type Meta = {
  variables: { name: string; label: string; fallback: string; sample: string }[];
  categories: string[];
  languages: string[];
  layouts: string[];
  translators: { slug: string; name: string; languageCode: string }[];
  canUseCustomHtml: boolean;
  adminEmail: string | null;
};

export type Template = {
  id: number;
  name: string;
  category: string;
  language: string;
  subject: string;
  preheader: string;
  design: EmailDesign;
  updatedAt: string;
  previewHtml: string;
};
export type TemplateInput = Pick<Template, 'name' | 'category' | 'language' | 'subject' | 'preheader' | 'design'>;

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

export type AudienceSummaryData = {
  matching: number;
  selected: number;
  excluded: number;
  unsubscribed: number;
  invalid: number;
  suppressed: number;
  noConsent: number;
  eligible: number;
};

export type Recipient = {
  id: number;
  email: string;
  name: string | null;
  registeredAt: string;
  lastActiveAt: string | null;
  language: string | null;
  subscription: 'subscribed' | 'unsubscribed' | 'not_recorded';
  dailySubscriber: boolean;
  suppression: string | null;
  eligibility: 'eligible' | 'invalid' | 'unsubscribed' | 'suppressed' | 'no_consent';
};

export type AudiencePage = {
  rows: Recipient[];
  total: number;
  registered: number;
  page: number;
  pages: number;
  limit: number;
  languages: string[];
  requireConsent: boolean;
  summary: AudienceSummaryData;
};

export type CampaignStatus =
  | 'draft' | 'scheduled' | 'queued' | 'sending' | 'completed' | 'partially_failed' | 'failed' | 'cancelled';

export type EmailCampaign = {
  id: number;
  name: string;
  subject: string;
  preheader: string;
  category: string;
  language: string;
  senderName: string;
  senderEmail: string;
  replyTo: string;
  templateId: number | null;
  design: EmailDesign;
  audience: AudienceSpec;
  status: CampaignStatus;
  scheduledAt: string | null;
  timezone: string | null;
  startedAt: string | null;
  completedAt: string | null;
  recipientCount: number;
  createdAt: string;
  updatedAt: string;
  counts: Record<string, number>;
};

export type CampaignRow = Omit<EmailCampaign, 'design' | 'audience'> & {
  sent: number;
  openRate: number | null;
  clickRate: number | null;
};

export type CampaignInput = Partial<
  Pick<EmailCampaign, 'name' | 'subject' | 'preheader' | 'category' | 'language' | 'senderName' | 'senderEmail' | 'replyTo' | 'design' | 'audience'>
> & { templateId?: number };

export type Review = {
  campaignId: number;
  status: CampaignStatus;
  kind: 'marketing' | 'transactional';
  summary: AudienceSummaryData | null;
  recipientCount: number;
  sample: { email: string; name: string | null } | null;
  provider: string;
  ratePerMinute: number;
  checklist: { key: string; label: string; ok: boolean; detail: string }[];
  ready: boolean;
};

export type Totals = {
  sent: number;
  accepted: number;
  delivered: number;
  bounced: number;
  failed: number;
  queued: number;
  suppressed: number;
  opened: number;
  clicked: number;
  unsubscribed: number;
  acceptanceRate: number | null;
  deliveryRate: number | null;
  openRate: number | null;
  clickRate: number | null;
  unsubscribeRate: number | null;
};

export type ProviderStatus = {
  lastSuccessAt: string | null;
  lastError: string | null;
  lastErrorAt: string | null;
  lastVerifiedAt: string | null;
};

export type Overview = {
  registeredUsers: number;
  eligibleRecipients: number;
  requireConsent: boolean;
  templates: number;
  totals: Totals;
  recent: CampaignRow[];
  smtp: ProviderStatus & { configured: boolean; source: string | null; provider: string };
};

export type Analytics = {
  from: string;
  to: string;
  tracking: { opens: boolean; clicks: boolean };
  webhooks: boolean;
  totals: Totals;
  trend: { day: string; accepted: number; failed: number; opened: number; clicked: number }[];
  campaigns: (Totals & { id: number; name: string; subject: string })[];
};

export type MessageRow = {
  id: number;
  campaignId: number | null;
  campaignName: string | null;
  email: string;
  kind: string;
  subject: string;
  status: string;
  provider: string | null;
  providerId: string | null;
  attempts: number;
  lastError: string | null;
  createdAt: string;
  sentAt: string | null;
  deliveredAt: string | null;
  openedAt: string | null;
  clickedAt: string | null;
  unsubscribedAt: string | null;
};

export type History = {
  items: MessageRow[];
  total: number;
  page: number;
  pages: number;
  campaigns: { id: number; name: string }[];
  providers: string[];
};

export type Schedule = { dayOfWeek?: number; dayOfMonth?: number; hourUtc?: number; startDate?: string; endDate?: string; sendDate?: string };

export type Automation = {
  id: number;
  key: string;
  name: string;
  trigger: string;
  audience: string;
  cadence: 'event' | 'daily' | 'weekly' | 'monthly' | 'window' | 'date';
  kind: 'marketing' | 'transactional';
  enabled: boolean;
  templateId: number | null;
  delayHours: number;
  frequencyDays: number;
  conditions: { inactiveDays?: number };
  schedule: Schedule;
  lastRunAt: string | null;
  history: { id: number; matched: number; queued: number; skipped: number; error: string | null; createdAt: string }[];
};

export type StudioSettings = {
  branding: {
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
  sender: { name: string; email: string; replyTo: string; allowed: string[] };
  delivery: { requireConsent: boolean; ratePerMinute: number; batchSize: number; maxAttempts: number; dailyLimit: number; maxRecipients: number };
  tracking: { opens: boolean; clicks: boolean };
  domain: { dkimSelector: string };
  status: ProviderStatus;
};

export type Provider = { id: string; name: string; host: string; port: number; secure: boolean; hint: string };

export type SettingsData = {
  smtp: AdminMailSettings & { provider: string };
  studio: StudioSettings;
  providers: Provider[];
  webhooks: { configured: boolean; url: string };
  encryption: boolean;
};

const BASE = '/admin/email-studio';
const get = <T>(path: string, params?: Record<string, string | number | boolean | undefined>) => api<T>(`${BASE}${path}`, { params });
const send = <T>(method: string, path: string, body?: unknown) =>
  api<T>(`${BASE}${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) });

export const emailApi = {
  meta: () => get<Meta>('/meta'),
  overview: (from?: string, to?: string) => get<Overview>('/overview', { from, to }),
  analytics: (from?: string, to?: string) => get<Analytics>('/analytics', { from, to }),
  render: (body: { design: EmailDesign; subject: string; preheader: string; language: string; category: string; userId?: number }) =>
    send<Rendered>('POST', '/render', body),
  verse: (surah: number, ayah: number, translator?: string) =>
    get<{ arabic: string; translation: string; translator: string; reference: string }>('/verse', { surah, ayah, translator }),

  templates: () => get<Template[]>('/templates'),
  template: (id: number) => get<Template>(`/templates/${id}`),
  createTemplate: (body: TemplateInput) => send<Template>('POST', '/templates', body),
  updateTemplate: (id: number, body: TemplateInput) => send<Template>('PUT', `/templates/${id}`, body),
  duplicateTemplate: (id: number) => send<Template>('POST', `/templates/${id}/duplicate`),
  deleteTemplate: (id: number) => send<{ ok: boolean }>('DELETE', `/templates/${id}`),

  audience: (params: AudienceFilters & { page?: number; limit?: number; kind?: string }) => get<AudiencePage>('/audience', params),
  resolve: (spec: AudienceSpec, category: string) =>
    send<{ summary: AudienceSummaryData; sample: { id: number | null; email: string; name: string | null }[] }>(
      'POST',
      `/audience/resolve?category=${encodeURIComponent(category)}`,
      spec,
    ),
  segments: () => get<{ id: number; name: string; filters: AudienceFilters; createdAt: string }[]>('/segments'),
  createSegment: (name: string, filters: AudienceFilters) => send('POST', '/segments', { name, filters }),
  deleteSegment: (id: number) => send('DELETE', `/segments/${id}`),
  imports: () => get<{ id: number; name: string; consentNote: string; authorizedBy: string; count: number; createdAt: string }[]>('/imports'),
  importContacts: (body: { name: string; consentNote: string; confirmed: boolean; rows: string }) =>
    send<{ id: number; count: number; invalid: number; duplicates: number }>('POST', '/imports', body),
  deleteImport: (id: number) => send('DELETE', `/imports/${id}`),
  consent: (
    userIds: number[],
    consent: boolean,
    source: string,
    opts?: { allMatching?: boolean; filters?: AudienceFilters; excludeIds?: number[] },
  ) => send<{ updated: number }>('POST', '/consent', { userIds, consent, source, ...opts }),
  suppressions: (q: string, page: number) =>
    get<{ items: { id: number; email: string; reason: string; source: string | null; createdAt: string }[]; total: number; page: number; pages: number }>(
      '/suppressions',
      { q, page },
    ),
  suppress: (email: string, reason: string) => send('POST', '/suppressions', { email, reason }),
  unsuppress: (id: number) => send('DELETE', `/suppressions/${id}`),

  campaigns: (params?: { status?: string; q?: string }) => get<CampaignRow[]>('/campaigns', params),
  campaign: (id: number) => get<EmailCampaign>(`/campaigns/${id}`),
  createCampaign: (body: CampaignInput) => send<EmailCampaign>('POST', '/campaigns', body),
  fromAd: (adId: number) => send<EmailCampaign>('POST', `/campaigns/from-ad/${adId}`),
  updateCampaign: (id: number, body: CampaignInput) => send<EmailCampaign>('PATCH', `/campaigns/${id}`, body),
  deleteCampaign: (id: number) => send('DELETE', `/campaigns/${id}`),
  duplicateCampaign: (id: number) => send<EmailCampaign>('POST', `/campaigns/${id}/duplicate`),
  review: (id: number) => get<Review>(`/campaigns/${id}/review`),
  preview: (id: number, userId?: number) => get<Rendered>(`/campaigns/${id}/preview`, { userId }),
  sendTest: (id: number) => send<{ to: string }>('POST', `/campaigns/${id}/test`),
  sendNow: (id: number, expectedRecipients: number) => send<EmailCampaign>('POST', `/campaigns/${id}/send`, { expectedRecipients }),
  schedule: (id: number, at: string, timezone: string, expectedRecipients: number) =>
    send<EmailCampaign>('POST', `/campaigns/${id}/schedule`, { at, timezone, expectedRecipients }),
  unschedule: (id: number) => send<EmailCampaign>('POST', `/campaigns/${id}/unschedule`),
  cancel: (id: number) => send<EmailCampaign>('POST', `/campaigns/${id}/cancel`),
  retryCampaign: (id: number) => send<{ queued: number }>('POST', `/campaigns/${id}/retry`),

  messages: (params: Record<string, string | number | undefined>) => get<History>('/messages', params),
  message: (id: number) => get<MessageRow & { campaign: { id: number; name: string } | null; previewHtml: string | null }>(`/messages/${id}`),
  retryMessage: (id: number) => send('POST', `/messages/${id}/retry`),

  automations: () => get<Automation[]>('/automations'),
  updateAutomation: (key: string, body: Record<string, unknown>) => send('PATCH', `/automations/${key}`, body),

  settings: () => get<SettingsData>('/settings'),
  saveSmtp: (body: Record<string, unknown>) => send('PATCH', '/settings/smtp', body),
  verifySmtp: () => send<{ ok: boolean; error?: string }>('POST', '/settings/smtp/verify'),
  testSmtp: () => send<{ to: string }>('POST', '/settings/smtp/test'),
  saveSection: (section: 'sender' | 'branding' | 'delivery' | 'tracking' | 'domain', body: object) => send('PATCH', `/settings/${section}`, body),
  domainCheck: () => get<{ domain: string | null; records: { type: string; name: string; value: string | null }[] }>('/settings/domain-check'),
  audit: () => get<{ id: number; actor: string; action: string; target: string | null; createdAt: string }[]>('/settings/audit'),
};
