import { NotFoundException } from '@nestjs/common';
import { AdminAudioService } from './admin-audio.service';
import { AdminLearningService } from './admin-learning.service';

describe('AdminAudioService', () => {
  it('rejects unknown resources and has unique keys', async () => {
    const service = new AdminAudioService({} as never);
    await expect(service.get('nope', {})).rejects.toBeInstanceOf(NotFoundException);
    expect(new Set(AdminAudioService.RESOURCES).size).toBe(AdminAudioService.RESOURCES.length);
  });

  it('reports coverage against the full 114-surah set', async () => {
    const prisma = {
      recitationResource: {
        count: jest.fn().mockResolvedValue(1),
        findMany: jest.fn().mockResolvedValue([
          { type: 'chapter', reciterName: 'R', style: 'Murattal', isActive: true, _count: { chapterAudio: 57, ayahAudio: 0 } },
        ]),
      },
    };
    const res = await new AdminAudioService(prisma as never).get('audio-availability', {});
    expect(res.rows[0]).toMatchObject({ stored: 57, expected: 114, coverage: '50%', status: 'partial' });
  });
});

describe('AdminLearningService', () => {
  it('rejects unknown resources and has unique keys', async () => {
    const service = new AdminLearningService({} as never);
    await expect(service.get('nope', {})).rejects.toBeInstanceOf(NotFoundException);
    expect(new Set(AdminLearningService.RESOURCES).size).toBe(AdminLearningService.RESOURCES.length);
  });

  it('never returns attempt transcripts', async () => {
    const prisma = {
      hifzAttempt: {
        count: jest.fn().mockResolvedValue(1),
        findMany: jest.fn().mockResolvedValue([
          { createdAt: new Date('2026-12-01'), userId: 7, surahNumber: 2, ayahNumber: 255, mode: 'type', accuracy: 91.234, isCorrect: true },
        ]),
      },
    };
    const res = await new AdminLearningService(prisma as never).get('recitation-attempts', { q: '2:255' });
    expect(prisma.hifzAttempt.findMany.mock.calls[0][0].select).not.toHaveProperty('transcript');
    expect(prisma.hifzAttempt.findMany.mock.calls[0][0].where).toEqual({ surahNumber: 2, ayahNumber: 255 });
    expect(res.rows[0]).toMatchObject({ ayah: '2:255', accuracy: '91.2%', result: 'correct' });
  });
});
