import { Injectable, Logger } from '@nestjs/common';
import { FirebaseAdminProvider } from './providers/firebase-admin.provider';
import { AssignmentNotificationPayload } from './providers/notification-provider.interface';

// WhatsApp/SMS (Twilio) quedó desactivado a pedido — demasiada friction para
// el usuario final (sandbox, cuenta trial, plantillas). El provider y el
// contrato NotificationProvider se dejan intactos por si se reactiva más
// adelante; hoy el único canal activo es push (FCM). Email queda como idea
// para un futuro canal adicional.
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private pushProvider: FirebaseAdminProvider) {}

  /**
   * Envía la notificación push nativa (FCM) al miembro, si tiene un token
   * registrado. "Best effort": si falla (sin Firebase configurado, sin
   * token, error de red) se registra el problema pero NUNCA se lanza un
   * error hacia arriba — crear o editar una asignación no debe fallar solo
   * porque no se pudo avisar al miembro.
   */
  async notifyAssignment(payload: AssignmentNotificationPayload): Promise<boolean> {
    if (!payload.fcmToken) {
      return false;
    }
    try {
      await this.pushProvider.sendPush(payload);
      return true;
    } catch (error) {
      this.logger.warn(
        `No se pudo enviar push a ${payload.memberName}: ${(error as Error).message}`,
      );
      return false;
    }
  }
}
