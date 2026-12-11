import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateMotivationSettingsDto } from './dto/update-motivation-settings.dto';

const DEFAULTS = { enabled: true, pinnedKey: null, pinnedUntil: null };

/**
 * Data for the automatic daily message. The day's pick happens in the browser
 * (frontend/src/lib/daily-motivation/rotation.ts) so it follows the visitor's date.
 */
@Injectable()
export class MotivationService {
  constructor(private readonly prisma: PrismaService) {}

  private async settings() {
    try {
      const row = await this.prisma.motivationSetting.findUnique({ where: { id: 1 } });
      if (!row) return DEFAULTS;
      const { enabled, pinnedKey, pinnedUntil } = row;
      return { enabled, pinnedKey, pinnedUntil };
    } catch (err) {
      // Table not created yet: keep rotating.
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2021') {
        return DEFAULTS;
      }
      throw err;
    }
  }

  async daily(language: string) {
    const [settings, messages] = await Promise.all([
      this.settings(),
      this.prisma.motivationalMessage.findMany({
        where: { isActive: true, status: 'approved', language },
        orderBy: { id: 'asc' },
        select: { id: true, message: true },
      }),
    ]);
    return { ...settings, messages };
  }

  async updateSettings(dto: UpdateMotivationSettingsDto) {
    const data: { enabled?: boolean; pinnedKey?: string | null; pinnedUntil?: string | null } = {};
    if (typeof dto.enabled === 'boolean') data.enabled = dto.enabled;
    if (dto.pinnedKey !== undefined) {
      if (dto.pinnedKey?.startsWith('db:')) {
        const live = await this.prisma.motivationalMessage.count({
          where: { id: Number(dto.pinnedKey.slice(3)), isActive: true, status: 'approved' },
        });
        if (!live) throw new BadRequestException('Only an approved, active message can be pinned');
      }
      data.pinnedKey = dto.pinnedKey;
      data.pinnedUntil = dto.pinnedKey ? (dto.pinnedUntil ?? null) : null;
    }
    await this.prisma.motivationSetting.upsert({
      where: { id: 1 },
      create: { id: 1, ...data },
      update: data,
    });
    return this.settings();
  }
}
