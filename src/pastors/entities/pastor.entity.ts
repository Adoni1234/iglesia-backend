import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Pastor que se muestra en la web. Es una lista aparte de los usuarios:
 * no es necesario que el pastor tenga cuenta para aparecer.
 */
@Entity('pastors')
export class Pastor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  /** Cargo, ej. "Pastor Principal". */
  @Column()
  title: string;

  /** Ruta relativa de la foto, ej. "/uploads/pastors/abc.jpg". Null = sin foto. */
  @Column({ nullable: true })
  photoUrl: string;

  /** Orden de aparición en la web (menor primero). */
  @Column({ default: 0 })
  position: number;
}
