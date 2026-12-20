import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ServiceSchedule } from './entities/service-schedule.entity';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Injectable()
export class SchedulesService {
  constructor(
    @InjectRepository(ServiceSchedule) private schedulesRepository: Repository<ServiceSchedule>,
  ) {}

  create(dto: CreateScheduleDto): Promise<ServiceSchedule> {
    return this.schedulesRepository.save(this.schedulesRepository.create(dto));
  }

  findAll(): Promise<ServiceSchedule[]> {
    return this.schedulesRepository.find({ order: { position: 'ASC', day: 'ASC' } });
  }

  async findOne(id: string): Promise<ServiceSchedule> {
    const schedule = await this.schedulesRepository.findOne({ where: { id } });
    if (!schedule) {
      throw new NotFoundException('Horario no encontrado.');
    }
    return schedule;
  }

  async update(id: string, dto: UpdateScheduleDto): Promise<ServiceSchedule> {
    const schedule = await this.findOne(id);
    Object.assign(schedule, dto);
    return this.schedulesRepository.save(schedule);
  }

  async remove(id: string): Promise<void> {
    const schedule = await this.findOne(id);
    await this.schedulesRepository.remove(schedule);
  }
}
