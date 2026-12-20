import { Injectable, Logger } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { AssignmentNotificationPayload } from './notification-provider.interface';

/**
 * Envía notificaciones push nativas (Android/iOS) vía Firebase Cloud
 * Messaging, usando el token FCM que la app registra en
 * PATCH /users/me/fcm-token.
 *
 * Es un canal independiente de Twilio (WhatsApp/SMS): si no hay
 * credenciales de Firebase o el miembro no tiene token registrado,
 * simplemente no se envía push, sin afectar los demás canales.
 */
@Injectable()
export class FirebaseAdminProvider {
  private readonly logger = new Logger(FirebaseAdminProvider.name);
  private readonly isConfigured: boolean;

  constructor() {
    const serviceAccountPath = path.join(process.cwd(), 'firebase-service-account.json');
    this.isConfigured = fs.existsSync(serviceAccountPath);

    if (this.isConfigured) {
      if (!getApps().length) {
        const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf-8'));
        initializeApp({
          credential: cert(serviceAccount),
        });
      }
    } else {
      this.logger.warn(
        'Firebase no está configurado (falta firebase-service-account.json); no se enviarán notificaciones push.',
      );
    }
  }

  async sendPush(payload: AssignmentNotificationPayload): Promise<void> {
    if (!this.isConfigured) {
      throw new Error('Firebase no está configurado; no se puede enviar la notificación push.');
    }
    if (!payload.fcmToken) {
      throw new Error('El miembro no tiene un token de notificaciones push registrado.');
    }

    try {
      await getMessaging().send({
        token: payload.fcmToken,
        notification: {
          title: 'Nueva asignación de servicio',
          body: `${payload.ministryName} · ${payload.role} — ${payload.date}`,
        },
        data: {
          type: 'assignment',
        },
      });
    } catch (error) {
      this.logger.error(`Error enviando push a ${payload.memberName}: ${error}`);
      throw error;
    }
  }
}
