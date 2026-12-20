import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MinistriesModule } from './ministries/ministries.module';
import { AssignmentsModule } from './assignments/assignments.module';
import { EventsModule } from './events/events.module';
import { SermonsModule } from './sermons/sermons.module';
import { ContentModule } from './content/content.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SchedulesModule } from './schedules/schedules.module';
import { PastorsModule } from './pastors/pastors.module';
import { User } from './users/entities/user.entity';
import { Ministry } from './ministries/entities/ministry.entity';
import { Assignment } from './assignments/entities/assignment.entity';
import { Event } from './events/entities/event.entity';
import { Sermon } from './sermons/entities/sermon.entity';
import { SiteContent } from './content/entities/site-content.entity';
import { ServiceSchedule } from './schedules/entities/service-schedule.entity';
import { Pastor } from './pastors/entities/pastor.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        // En producción (Vercel) la conexión viene de DATABASE_URL (cadena completa de Neon).
        // En desarrollo local, si no existe, se usan las variables DB_* del .env de Docker.
        const databaseUrl = config.get<string>('DATABASE_URL');

        const connection = databaseUrl
          ? { url: databaseUrl, ssl: true }
          : {
              host: config.get<string>('DB_HOST'),
              port: config.get<number>('DB_PORT'),
              username: config.get<string>('DB_USERNAME'),
              password: config.get<string>('DB_PASSWORD'),
              database: config.get<string>('DB_NAME'),
            };

        return {
          type: 'postgres' as const,
          ...connection,
          entities: [
            User,
            Ministry,
            Assignment,
            Event,
            Sermon,
            SiteContent,
            ServiceSchedule,
            Pastor,
          ],
          // synchronize=true crea/actualiza las tablas automáticamente.
          // Para producción con datos reales, conviene pasar a migraciones.
          synchronize: true,
        };
      },
    }),
    AuthModule,
    UsersModule,
    MinistriesModule,
    AssignmentsModule,
    EventsModule,
    SermonsModule,
    ContentModule,
    NotificationsModule,
    SchedulesModule,
    PastorsModule,
  ],
})
export class AppModule {}
