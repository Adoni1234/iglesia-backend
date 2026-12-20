import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sermon } from './entities/sermon.entity';
import { CreateSermonDto } from './dto/create-sermon.dto';
import { UpdateSermonDto } from './dto/update-sermon.dto';

@Injectable()
export class SermonsService {
  constructor(@InjectRepository(Sermon) private sermonsRepository: Repository<Sermon>) {}

  create(dto: CreateSermonDto): Promise<Sermon> {
    return this.sermonsRepository.save(this.sermonsRepository.create(dto));
  }

  findAll(): Promise<Sermon[]> {
    return this.sermonsRepository.find({ order: { date: 'DESC' } });
  }

  async findOne(id: string): Promise<Sermon> {
    const sermon = await this.sermonsRepository.findOne({ where: { id } });
    if (!sermon) {
      throw new NotFoundException('Predicación no encontrada.');
    }
    return sermon;
  }

  async update(id: string, dto: UpdateSermonDto): Promise<Sermon> {
    const sermon = await this.findOne(id);
    Object.assign(sermon, dto);
    return this.sermonsRepository.save(sermon);
  }

  async remove(id: string): Promise<void> {
    const sermon = await this.findOne(id);
    await this.sermonsRepository.remove(sermon);
  }
}
