import { Module } from '@nestjs/common';
import { IndexerService } from './indexer.service';
import { IndexerProcessor } from './indexer.processor';
import { StellarClientService } from './stellar-client.service';
import { ClassificationModule } from '../classification/classification.module';

@Module({
  imports: [ClassificationModule],
  providers: [IndexerService, IndexerProcessor, StellarClientService],
  exports: [IndexerService],
})
export class IndexerModule {}
