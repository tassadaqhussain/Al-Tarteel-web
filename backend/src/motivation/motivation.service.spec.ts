import { BadRequestException } from '@nestjs/common';
import { MotivationService } from './motivation.service';

function setup(row: object | null = null, liveCount = 1) {
  const prisma = {
    motivationSetting: {
      findUnique: jest.fn().mockResolvedValue(row),
      upsert: jest.fn().mockResolvedValue(undefined),
    },
    motivationalMessage: {
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(liveCount),
    },
  };
  return { prisma, service: new MotivationService(prisma as never) };
}

describe('MotivationService', () => {
  it('rotates automatically when no admin has changed anything', async () => {
    const { service, prisma } = setup();
    await expect(service.daily('en')).resolves.toEqual({
      enabled: true,
      pinnedKey: null,
      pinnedUntil: null,
      messages: [],
    });
    expect(prisma.motivationalMessage.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true, status: 'approved', language: 'en' } }),
    );
  });

  it('refuses to pin a message that is not live', async () => {
    const { service, prisma } = setup(null, 0);
    await expect(service.updateSettings({ pinnedKey: 'db:7' })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.motivationSetting.upsert).not.toHaveBeenCalled();
  });

  it('clears the end date when unpinning and leaves visibility alone', async () => {
    const { service, prisma } = setup();
    await service.updateSettings({ pinnedKey: null, pinnedUntil: '2026-12-10' });
    expect(prisma.motivationSetting.upsert.mock.calls[0][0].update).toEqual({
      pinnedKey: null,
      pinnedUntil: null,
    });
  });
});
