import { LEGACY_IDENTITY_MAP, buildIdentityIndex, slugify } from './reciter-identity-map';
import { resolveAyahAudioUrl, pool } from './reciter-sync.service';
import { RecitersAdminController } from './reciters-admin.controller';
import { AdminGuard } from '../admin/guards/admin.guard';
import { ForbiddenException } from '@nestjs/common';

describe('identity map', () => {
  it('maps each QF id to at most one legacy slug (no ambiguous merges)', () => {
    const chapter = new Map<number, string>();
    const ayah = new Map<number, string>();
    for (const [slug, m] of Object.entries(LEGACY_IDENTITY_MAP)) {
      if (m.chapterId !== undefined) {
        expect(chapter.has(m.chapterId)).toBe(false);
        chapter.set(m.chapterId, slug);
      }
      if (m.ayahId !== undefined) {
        expect(ayah.has(m.ayahId)).toBe(false);
        ayah.set(m.ayahId, slug);
      }
    }
    expect(buildIdentityIndex().byChapter.get(7)).toBe('alafasy');
  });
  it('slugifies QF names deterministically', () => {
    expect(slugify("Mishari Rashid al-`Afasy Streaming")).toBe('mishari-rashid-al-afasy-streaming');
  });
  it('resolves relative ayah audio paths against the QuranCDN origin only', () => {
    expect(resolveAyahAudioUrl('AbdulBaset/Mujawwad/mp3/001001.mp3')).toBe('https://audio.qurancdn.com/AbdulBaset/Mujawwad/mp3/001001.mp3');
    expect(resolveAyahAudioUrl('https://x.test/a.mp3')).toBe('https://x.test/a.mp3');
  });
  it('pool never exceeds its concurrency bound', async () => {
    let active = 0;
    let max = 0;
    await pool([...Array(20).keys()], 3, async () => {
      active++;
      max = Math.max(max, active);
      await new Promise((r) => setTimeout(r, 2));
      active--;
    });
    expect(max).toBeLessThanOrEqual(3);
  });
});

describe('admin permissions', () => {
  const ctx = (user: any) => ({ switchToHttp: () => ({ getRequest: () => ({ user }) }) }) as any;
  const OLD = process.env.ADMIN_EMAILS;
  beforeAll(() => (process.env.ADMIN_EMAILS = 'admin@example.com'));
  afterAll(() => (process.env.ADMIN_EMAILS = OLD));

  it('admin reciter routes sit behind JwtAuthGuard + AdminGuard', () => {
    const guards: any[] = Reflect.getMetadata('__guards__', RecitersAdminController);
    expect(guards.map((g) => g.name)).toEqual(['JwtAuthGuard', 'AdminGuard']);
  });
  it('rejects non-admins and anonymous users, allows admins', () => {
    const guard = new AdminGuard();
    expect(() => guard.canActivate(ctx(undefined))).toThrow(ForbiddenException);
    expect(() => guard.canActivate(ctx({ email: 'user@example.com' }))).toThrow(ForbiddenException);
    expect(guard.canActivate(ctx({ email: 'admin@example.com' }))).toBe(true);
  });
});
