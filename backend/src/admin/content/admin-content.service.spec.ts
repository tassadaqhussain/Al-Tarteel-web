import { NotFoundException } from '@nestjs/common';
import { AdminContentService } from './admin-content.service';

function makeService(overrides: Record<string, unknown> = {}) {
  const prisma = {
    surah: {
      count: jest.fn().mockResolvedValue(2),
      findMany: jest.fn().mockResolvedValue([
        { number: 1, nameSimple: 'Al-Fatihah', nameArabic: 'الفاتحة', revelationPlace: 'makkah', revelationOrder: 5, numberOfAyahs: 7, _count: { ayahs: 7 } },
        { number: 2, nameSimple: 'Al-Baqarah', nameArabic: 'البقرة', revelationPlace: 'madinah', revelationOrder: 87, numberOfAyahs: 286, _count: { ayahs: 280 } },
      ]),
      aggregate: jest.fn().mockResolvedValue({ _sum: { numberOfAyahs: 293 }, _count: { _all: 2 } }),
    },
    ayah: {
      count: jest.fn().mockResolvedValue(287),
      findMany: jest.fn().mockResolvedValue([
        { number: 255, juz: 3, hizb: 5, page: 42, textUthmani: 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ', surah: { number: 2, nameSimple: 'Al-Baqarah' } },
      ]),
    },
    ...overrides,
  };
  return { prisma, service: new AdminContentService(prisma as never) };
}

describe('AdminContentService', () => {
  it('rejects unknown resources', async () => {
    const { service } = makeService();
    await expect(service.get('nope', {})).rejects.toBeInstanceOf(NotFoundException);
  });

  it('lists every resource it advertises', () => {
    expect(AdminContentService.RESOURCES).toContain('surahs');
    expect(new Set(AdminContentService.RESOURCES).size).toBe(AdminContentService.RESOURCES.length);
  });

  it('reports missing ayahs per surah without altering names or text', async () => {
    const { service } = makeService();
    const res = await service.get('surahs', {});
    expect(res.rows[0]).toMatchObject({ nameArabic: 'الفاتحة', status: 'Complete' });
    expect(res.rows[1]).toMatchObject({ status: 'Missing 6', ayahsStored: 280 });
    expect(res.summary.find((s) => s.label === 'Ayahs expected')?.value).toBe('293');
  });

  it('clamps paging and returns Arabic text exactly as stored', async () => {
    const { service, prisma } = makeService();
    const res = await service.get('ayahs', { page: '0', pageSize: '9999', q: '2:255' });
    expect(res.pageSize).toBe(100);
    expect(res.page).toBe(1);
    expect(prisma.ayah.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { surah: { number: 2 }, number: 255 }, take: 100, skip: 0 }),
    );
    expect(res.rows[0]).toMatchObject({ ref: '2:255', text: 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ' });
  });
});
