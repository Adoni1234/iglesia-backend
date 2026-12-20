import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pastor } from './entities/pastor.entity';
import { CreatePastorDto } from './dto/create-pastor.dto';
import { UpdatePastorDto } from './dto/update-pastor.dto';

@Injectable()
export class PastorsService {
  constructor(@InjectRepository(Pastor) private pastorsRepository: Repository<Pastor>) {}

  create(dto: CreatePastorDto): Promise<Pastor> {
    return this.pastorsRepository.save(this.pastorsRepository.create(dto));
  }

  findAll(): Promise<Pastor[]> {
    return this.pastorsRepository.find({ order: { position: 'ASC', name: 'ASC' } });
  }

  async findOne(id: string): Promise<Pastor> {
    const pastor = await this.pastorsRepository.findOne({ where: { id } });
    if (!pastor) {
      throw new NotFoundException('Pastor no encontrado.');
    }
    return pastor;
  }

  async update(id: string, dto: UpdatePastorDto): Promise<Pastor> {
    const pastor = await this.findOne(id);
    Object.assign(pastor, dto);
    return this.pastorsRepository.save(pastor);
  }

  async setPhoto(id: string, photoUrl: string): Promise<Pastor> {
    const pastor = await this.findOne(id);
    pastor.photoUrl = photoUrl;
    return this.pastorsRepository.save(pastor);
  }

  async remove(id: string): Promise<void> {
    const pastor = await this.findOne(id);
    await this.pastorsRepository.remove(pastor);
  }
}
