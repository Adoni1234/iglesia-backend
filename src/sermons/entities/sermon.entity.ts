import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('sermons')
export class Sermon {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  series: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ nullable: true })
  videoId: string;
}
