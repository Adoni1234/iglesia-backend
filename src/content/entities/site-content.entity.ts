import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

/** Tabla de una sola fila con el contenido "global" que el pastor/secretaria editan. */
@Entity('site_content')
export class SiteContent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ default: 'Todo lo puedo en Cristo que me fortalece.' })
  verseText: string;

  @Column({ default: 'Filipenses 4:13' })
  verseReference: string;

  @Column({ default: false })
  isLive: boolean;

  @Column({ default: 'Próxima transmisión: Domingo 10:30 AM' })
  nextStreamLabel: string;

  @Column({ default: 'https://youtube.com' })
  youtubeChannelUrl: string;

  @UpdateDateColumn()
  updatedAt: Date;
}
