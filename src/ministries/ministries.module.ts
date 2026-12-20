import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ministry } from './entities/ministry.entity';
import { MinistriesService } from './ministries.service';
import { MinistriesController } from './ministries.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Ministry])],
  providers: [MinistriesService],
  controllers: [MinistriesController],
  exports: [MinistriesService],
})
export class MinistriesModule {}
