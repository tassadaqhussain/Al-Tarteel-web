import { QfClientService, QfHttpError, QfNotConfiguredError } from './qf-client.service';
import type { QfConfig } from './qf-config';

const config: QfConfig = {
  clientId: 'cid',
  clientSecret: 'secret',
  apiBaseUrl: 'https://api.test/content/api/v4',
  tokenUrl: 'https://auth.test/oauth2/token',
  scopes: ['content', 'content.audio.read'],
  requestTimeoutMs: 1000,
  maxRetries: 3,
  retryBaseMs: 10,
  concurrency: 2,
};

const httpErr = (status?: number, data: any = {}, headers: any = {}) =>
  Object.assign(new Error(`http ${status}`), { response: status ? { status, data, headers } : undefined });

function setup(handlers: { post?: jest.Mock; get?: jest.Mock }, cfg: Partial<QfConfig> = {}) {
  const svc = new QfClientService();
  const sleeps: number[] = [];
  svc.sleep = async (ms) => {
    sleeps.push(ms);
  };
  const http: any = { post: handlers.post ?? jest.fn(), get: handlers.get ?? jest.fn() };
  svc.configure({ http, config: { ...config, ...cfg } });
  return { svc, http, sleeps };
}

const token = (t = 'tok', expires_in = 3600) => ({ data: { access_token: t, expires_in } });

describe('QfClientService', () => {
  it('requests a client-credentials token with basic auth and sends x-auth-token/x-client-id', async () => {
    const post = jest.fn().mockResolvedValue(token());
    const get = jest.fn().mockResolvedValue({ data: { reciters: [{ id: 1, name: 'A' }] } });
    const { svc } = setup({ post, get });
    expect(await svc.listChapterReciters()).toHaveLength(1);
    expect(post.mock.calls[0][0]).toBe(config.tokenUrl);
    expect(post.mock.calls[0][1]).toContain('grant_type=client_credentials');
    expect(post.mock.calls[0][2].auth).toEqual({ username: 'cid', password: 'secret' });
    const req = get.mock.calls[0];
    expect(req[0]).toBe('https://api.test/content/api/v4/resources/chapter_reciters');
    expect(req[1].headers).toMatchObject({ 'x-auth-token': 'tok', 'x-client-id': 'cid' });
  });

  it('throws QfNotConfiguredError without credentials and never calls the network', async () => {
    const post = jest.fn();
    const { svc } = setup({ post }, { clientId: undefined });
    expect(svc.isConfigured()).toBe(false);
    await expect(svc.listRecitations()).rejects.toBeInstanceOf(QfNotConfiguredError);
    expect(post).not.toHaveBeenCalled();
  });

  it('caches the token and renews it automatically after expiry', async () => {
    const post = jest.fn().mockResolvedValueOnce(token('t1', 3600)).mockResolvedValueOnce(token('t2', 3600));
    const get = jest.fn().mockResolvedValue({ data: { recitations: [] } });
    const { svc } = setup({ post, get });
    await svc.listRecitations();
    await svc.listRecitations();
    expect(post).toHaveBeenCalledTimes(1);
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now + 3600 * 1000);
    await svc.listRecitations();
    (Date.now as jest.Mock).mockRestore();
    expect(post).toHaveBeenCalledTimes(2);
    expect(get.mock.calls[2][1].headers['x-auth-token']).toBe('t2');
  });

  it('dedupes concurrent token renewals', async () => {
    const post = jest.fn().mockImplementation(() => new Promise((r) => setTimeout(() => r(token()), 5)));
    const get = jest.fn().mockResolvedValue({ data: { recitations: [] } });
    const { svc } = setup({ post, get });
    await Promise.all([svc.listRecitations(), svc.listRecitations(), svc.listRecitations()]);
    expect(post).toHaveBeenCalledTimes(1);
  });

  it('refreshes the token once on a 401 and retries', async () => {
    const post = jest.fn().mockResolvedValueOnce(token('old')).mockResolvedValueOnce(token('new'));
    const get = jest.fn().mockRejectedValueOnce(httpErr(401)).mockResolvedValueOnce({ data: { recitations: [{ id: 1 }] } });
    const { svc } = setup({ post, get });
    expect(await svc.listRecitations()).toEqual([{ id: 1 }]);
    expect(get.mock.calls[1][1].headers['x-auth-token']).toBe('new');
  });

  it('falls back to the next scope on invalid_scope', async () => {
    const post = jest.fn().mockRejectedValueOnce(httpErr(400, { error: 'invalid_scope' })).mockResolvedValueOnce(token());
    const get = jest.fn().mockResolvedValue({ data: { recitations: [] } });
    const { svc } = setup({ post, get });
    await svc.listRecitations();
    expect(post.mock.calls[0][1]).toContain('scope=content');
    expect(decodeURIComponent(post.mock.calls[1][1])).toContain('scope=content.audio.read');
  });

  it('fails clearly (no secret in message) when the token endpoint rejects', async () => {
    const post = jest.fn().mockRejectedValue(httpErr(401, { error: 'invalid_client' }));
    const { svc } = setup({ post });
    const err = await svc.listRecitations().catch((e) => e);
    expect(err).toBeInstanceOf(QfHttpError);
    expect(err.message).not.toContain('secret');
  });

  it('backs off exponentially on 429 and honours Retry-After', async () => {
    const post = jest.fn().mockResolvedValue(token());
    const get = jest
      .fn()
      .mockRejectedValueOnce(httpErr(429, {}, { 'retry-after': '2' }))
      .mockRejectedValueOnce(httpErr(503))
      .mockResolvedValueOnce({ data: { recitations: [] } });
    const { svc, sleeps } = setup({ post, get });
    await svc.listRecitations();
    expect(sleeps[0]).toBe(2000);
    expect(sleeps[1]).toBeGreaterThanOrEqual(20); // 10ms base * 2^1
    expect(get).toHaveBeenCalledTimes(3);
  });

  it('retries network failures then gives up after maxRetries', async () => {
    const post = jest.fn().mockResolvedValue(token());
    const get = jest.fn().mockRejectedValue(httpErr(undefined));
    const { svc, sleeps } = setup({ post, get });
    await expect(svc.listRecitations()).rejects.toBeInstanceOf(QfHttpError);
    expect(get).toHaveBeenCalledTimes(4); // 1 + 3 retries
    expect(sleeps).toHaveLength(3);
  });

  it('does not retry 404s', async () => {
    const post = jest.fn().mockResolvedValue(token());
    const get = jest.fn().mockRejectedValue(httpErr(404, { message: 'nope', type: 'not_found' }));
    const { svc } = setup({ post, get });
    const err = await svc.getChapterRecitation(1, 1).catch((e) => e);
    expect(err.status).toBe(404);
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('follows pagination for ayah recitations', async () => {
    const post = jest.fn().mockResolvedValue(token());
    const get = jest
      .fn()
      .mockResolvedValueOnce({ data: { audio_files: [{ verse_key: '2:1', url: 'a' }], pagination: { next_page: 2 } } })
      .mockResolvedValueOnce({ data: { audio_files: [{ verse_key: '2:2', url: 'b' }], pagination: { next_page: null } } });
    const { svc } = setup({ post, get });
    const files = await svc.listAyahRecitations(7, 2);
    expect(files.map((f) => f.verse_key)).toEqual(['2:1', '2:2']);
    expect(get.mock.calls[1][1].params).toMatchObject({ chapter_number: 2, page: 2 });
  });
});
