import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assignment } from './entities/assignment.entity';
import { User } from '../users/entities/user.entity';
import { Ministry } from '../ministries/entities/ministry.entity';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AssignmentsService {
  constructor(
    @InjectRepository(Assignment) private assignmentsRepository: Repository<Assignment>,
    @InjectRepository(User) private usersRepository: Repository<User>,
    @InjectRepository(Ministry) private ministriesRepository: Repository<Ministry>,
    private notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateAssignmentDto, assignedById: string): Promise<Assignment> {
    const member = await this.usersRepository.findOne({ where: { id: dto.memberId } });
    if (!member) {
      throw new NotFoundException('Miembro no encontrado.');
    }
    const ministry = await this.ministriesRepository.findOne({ where: { id: dto.ministryId } });
    if (!ministry) {
      throw new NotFoundException('Ministerio no encontrado.');
    }

    const assignment = this.assignmentsRepository.create({
      memberId: dto.memberId,
      ministryId: dto.ministryId,
      date: dto.date,
      role: dto.role,
      notes: dto.notes,
      assignedById,
    });
    const saved = await this.assignmentsRepository.save(assignment);

    if (dto.notifyNow && member.fcmToken) {
      await this.notifyMember(saved, member, ministry);
    }

    return saved;
  }

  async notify(id: string): Promise<Assignment> {
    const assignment = await this.assignmentsRepository.findOne({
      where: { id },
      relations: ['member', 'ministry'],
    });
    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada.');
    }
    if (!assignment.member.fcmToken) {
      throw new NotFoundException(
        'El miembro no tiene notificaciones push registradas (debe iniciar sesión en la app).',
      );
    }
    return this.notifyMember(assignment, assignment.member, assignment.ministry);
  }

  private async notifyMember(assignment: Assignment, member: User, ministry: Ministry): Promise<Assignment> {
    const sent = await this.notificationsService.notifyAssignment({
      toPhone: member.phone,
      fcmToken: member.fcmToken,
      memberName: member.fullName,
      ministryName: ministry.name,
      role: assignment.role,
      date: assignment.date,
      notes: assignment.notes,
    });
    // Solo se marca como notificado si el push realmente se envió. Si
    // Firebase no está configurado o el miembro no tiene token, la
    // asignación se guarda igual pero sin notifiedAt, para que quede claro
    // que el miembro no fue avisado.
    if (sent) {
      assignment.notifiedAt = new Date();
    }
    return this.assignmentsRepository.save(assignment);
  }

  findAll(filters: { memberId?: string; date?: string }): Promise<Assignment[]> {
    return this.assignmentsRepository.find({
      where: {
        ...(filters.memberId ? { memberId: filters.memberId } : {}),
        ...(filters.date ? { date: filters.date } : {}),
      },
      relations: ['member', 'ministry'],
      order: { date: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Assignment> {
    const assignment = await this.assignmentsRepository.findOne({
      where: { id },
      relations: ['member', 'ministry'],
    });
    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada.');
    }
    return assignment;
  }

  async update(id: string, dto: UpdateAssignmentDto): Promise<Assignment> {
    const assignment = await this.findOne(id);
    Object.assign(assignment, dto);
    return this.assignmentsRepository.save(assignment);
  }

  async remove(id: string): Promise<void> {
    const assignment = await this.findOne(id);
    await this.assignmentsRepository.remove(assignment);
  }
}
