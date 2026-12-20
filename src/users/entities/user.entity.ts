import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../../common/enums/role.enum';
import { Ministry } from '../../ministries/entities/ministry.entity';
import { Assignment } from '../../assignments/entities/assignment.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  fullName: string;

  @Column({ unique: true })
  email: string;

  @Column({ select: false })
  passwordHash: string;

  /** Teléfono en formato E.164 (ej. +18091234567), usado para WhatsApp/SMS. */
  @Column({ type: 'varchar', nullable: true })
  phone: string | null;

  @Column({ type: 'enum', enum: Role, default: Role.MIEMBRO })
  role: Role;

  /** Ministerio principal al que pertenece el miembro (opcional). */
  @ManyToOne(() => Ministry, (ministry) => ministry.members, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'ministryId' })
  ministry: Ministry | null;

  @Column({ type: 'uuid', nullable: true })
  ministryId: string | null;

  @OneToMany(() => Assignment, (assignment) => assignment.member)
  assignments: Assignment[];

  @Column({ default: true })
  active: boolean;

  /** Token de Firebase Cloud Messaging del dispositivo móvil del usuario (para notificaciones push). */
  @Column({ type: 'varchar', nullable: true })
  fcmToken: string | null;

  @CreateDateColumn()
  createdAt: Date;
}