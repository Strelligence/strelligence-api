import { Module } from '@nestjs/common';
import { RecurringDetectionService } from './recurring-detection.service';

@Module({
  providers: [RecurringDetectionService],
  exports: [RecurringDetectionService],
})
export class RecurringDetectionModule {}
