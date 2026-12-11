import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, Matches } from 'class-validator';

export class UpdateMotivationSettingsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional({ description: 'Built-in id or db:<id>; null returns to automatic' })
  @IsOptional()
  @Matches(/^(db:\d{1,9}|[a-z_]{1,40}-\d{1,4})$/)
  pinnedKey?: string | null;

  @ApiPropertyOptional({ description: 'YYYY-MM-DD last day of the pin; null = until unpinned' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  pinnedUntil?: string | null;
}
