import { NotFoundException } from '@nestjs/common';
import { AdminInsightsService } from './admin-insights.service';

describe('AdminInsightsService', () => {
  it('rejects unknown resources and has unique keys', async () => {
    const service = new AdminInsightsService({} as never, {} as never);
    await expect(service.get('nope', {})).rejects.toBeInstanceOf(NotFoundException);
    expect(new Set(AdminInsightsService.RESOURCES).size).toBe(AdminInsightsService.RESOURCES.length);
  });

  it('filters live health checks per page', async () => {
    const dash = {
      health: jest.fn().mockResolvedValue({
        overall: 'degraded',
        checks: [
          { key: 'redis', label: 'Redis cache', state: 'degraded', latencyMs: 9, checkedAt: 't' },
          { key: 'api', label: 'Backend API', state: 'healthy', checkedAt: 't' },
        ],
      }),
    };
    const service = new AdminInsightsService({} as never, dash as never);
    const redis = await service.get('redis-cache', {});
    expect(redis.rows).toHaveLength(1);
    expect(redis.rows[0]).toMatchObject({ component: 'Redis cache', status: 'degraded', latency: 9 });
    const all = await service.get('system-health', {});
    expect(all.rows).toHaveLength(2);
    expect(all.summary[0].value).toBe('degraded');
  });

  it('clamps paging', async () => {
    const dash = { health: jest.fn().mockResolvedValue({ overall: 'healthy', checks: [] }) };
    const res = await new AdminInsightsService({} as never, dash as never).get('api-health', { page: '-4', pageSize: '9999' });
    expect(res.page).toBe(1);
    expect(res.pageSize).toBe(100);
  });
});
