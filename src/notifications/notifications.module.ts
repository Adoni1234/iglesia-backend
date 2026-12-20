import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { FirebaseAdminProvider } from './providers/firebase-admin.provider';

// TwilioProvider (WhatsApp/SMS) ya no se registra aquí — el archivo sigue
// existiendo por si se reactiva ese canal más adelante.
@Module({
  providers: [NotificationsService, FirebaseAdminProvider],
  exports: [NotificationsService],
})
export class NotificationsModule {}
