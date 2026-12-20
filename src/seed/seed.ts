import 'reflect-metadata';
import { config as loadEnv } from 'dotenv';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { Ministry } from '../ministries/entities/ministry.entity';
import { Assignment } from '../assignments/entities/assignment.entity';
import { Event } from '../events/entities/event.entity';
import { Sermon } from '../sermons/entities/sermon.entity';
import { SiteContent } from '../content/entities/site-content.entity';
import { Role } from '../common/enums/role.enum';

loadEnv();

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [User, Ministry, Assignment, Event, Sermon, SiteContent],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('Conectado a la base de datos.');

  const usersRepository = dataSource.getRepository(User);

  const email = process.env.SEED_PASTOR_EMAIL ?? 'pastor@iglesia.com';
  const existing = await usersRepository.findOne({ where: { email } });

  if (existing) {
    console.log(`Ya existe un usuario pastor con el correo ${email}. No se creó ninguno nuevo.`);
  } else {
    const passwordHash = await bcrypt.hash(process.env.SEED_PASTOR_PASSWORD ?? 'changeme123', 10);
    const pastor = usersRepository.create({
      fullName: process.env.SEED_PASTOR_NAME ?? 'Pastor Principal',
      email,
      passwordHash,
      phone: process.env.SEED_PASTOR_PHONE ?? null,
      role: Role.PASTOR,
    });
    await usersRepository.save(pastor);
    console.log(`Usuario pastor creado: ${email}`);
  }

  await dataSource.destroy();
}

seed().catch((error) => {
  console.error('Error al ejecutar el seed:', error);
  process.exit(1);
});
