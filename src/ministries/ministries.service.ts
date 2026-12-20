import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ministry } from './entities/ministry.entity';
import { CreateMinistryDto } from './dto/create-ministry.dto';
import { UpdateMinistryDto } from './dto/update-ministry.dto';

@Injectable()
export class MinistriesService {
  constructor(@InjectRepository(Ministry) private ministriesRepository: Repository<Ministry>) {}

  create(dto: CreateMinistryDto): Promise<Ministry> {
    return this.ministriesRepository.save(this.ministriesRepository.create(dto));
  }

  findAll(): Promise<Ministry[]> {
    return this.ministriesRepository.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string): Promise<Ministry> {
    const ministry = await this.ministriesRepository.findOne({ where: { id } });
    if (!ministry) {
      throw new NotFoundException('Ministerio no encontrado.');
    }
    return ministry;
  }

  async update(id: string, dto: UpdateMinistryDto): Promise<Ministry> {
    const ministry = await this.findOne(id);
    Object.assign(ministry, dto);
    return this.ministriesRepository.save(ministry);
  }

  async remove(id: string): Promise<void> {
    const ministry = await this.findOne(id);
    await this.ministriesRepository.remove(ministry);
  }
}
