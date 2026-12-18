import { NotFoundException } from '@nestjs/common';
import { AdminCommunityService } from './admin-community.service';

describe('AdminCommunityService', () => {
  it('rejects unknown resources and has unique keys', async () => {
    await expect(new AdminCommunityService({} as never).get('nope', {})).rejects.toBeInstanceOf(NotFoundException);
    expect(new Set(AdminCommunityService.RESOURCES).size).toBe(AdminCommunityService.RESOURCES.length);
  });

  it('shows feedback by category without names or emails', async () => {
    const prisma = {
      feedback: {
        count: jest.fn().mockResolvedValue(1),
        findMany: jest.fn().mockResolvedValue([{ createdAt: new Date('2026-12-01'), rating: 4, message: 'x'.repeat(500), pageUrl: '/quran/1' }]),
      },
    };
    const res = await new AdminCommunityService(prisma as never).get('bug-reports', { q: 'crash' });
    const args = prisma.feedback.findMany.mock.calls[0][0];
    expect(args.where).toMatchObject({ category: 'bug' });
    expect(args.select).not.toHaveProperty('email');
    expect(args.select).not.toHaveProperty('name');
    expect(String(res.rows[0].message).length).toBeLessThanOrEqual(241);
  });
});
