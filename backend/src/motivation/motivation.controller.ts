import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MotivationService } from './motivation.service';

@ApiTags('Motivation')
@Controller('motivation')
export class MotivationController {
  constructor(private readonly motivation: MotivationService) {}

  @Get()
  @ApiOperation({ summary: 'Public: daily message controls and approved messages' })
  daily(@Query('language') language?: string) {
    return this.motivation.daily((language || 'en').slice(0, 10).toLowerCase());
  }
}
