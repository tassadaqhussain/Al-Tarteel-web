import { Module } from '@nestjs/common';
import { MotivationController } from './motivation.controller';
import { MotivationService } from './motivation.service';

@Module({
  controllers: [MotivationController],
  providers: [MotivationService],
  exports: [MotivationService],
})
export class MotivationModule {}
