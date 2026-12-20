import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Ministry } from '../../ministries/entities/ministry.entity';

@Entity('assignments')
export class Assignment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** El miembro asignado a servir. */
  @ManyToOne(() => User, (user) => user.assignments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'memberId' })
  member: User;

  @Column()
  memberId: string;

  @ManyToOne(() => Ministry, (ministry) => ministry.assignments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ministryId' })
  ministry: Ministry;

  @Column()
  ministryId: string;

  /** Fecha del servicio (ej. el domingo que le toca). */
  @Column({ type: 'date' })
  date: string;

  /** Descripción de la parte asignada (ej. "Voz principal", "Recepción", "Maestro de Escuela Bíblica"). */
  @Column()
  role: string;

  @Column({ nullable: true })
  notes: string;

  /** Quién hizo la asignación (normalmente la secretaria). */
  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assignedById' })
  assignedBy: User | null;

  @Column({ nullable: true })
  assignedById: string | null;

  @Column({ type: 'timestamp', nullable: true })
  notifiedAt: Date | null;

  /** Si el miembro ya realizó esta parte del servicio. */
  @Column({ default: false })
  completed: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
