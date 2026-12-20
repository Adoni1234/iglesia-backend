import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Un horario de culto o actividad que se muestra en la sección "Horarios" de la web. */
@Entity('service_schedules')
export class ServiceSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Día de la semana, ej. "Domingo". */
  @Column()
  day: string;

  /** Nombre del culto o actividad, ej. "Culto Evangélico". */
  @Column()
  name: string;

  /** Hora, ej. "9:00 AM". */
  @Column()
  time: string;

  /** Orden de aparición en la web (menor primero). */
  @Column({ default: 0 })
  position: number;
}
