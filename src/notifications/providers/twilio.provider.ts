import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Twilio } from 'twilio';
import {
  AssignmentNotificationPayload,
  NotificationProvider,
} from './notification-provider.interface';

@Injectable()
export class TwilioProvider implements NotificationProvider {
  private readonly logger = new Logger(TwilioProvider.name);
  private client: Twilio | null = null;
  private readonly whatsappFrom: string;
  private readonly smsFrom: string;
  private readonly isConfigured: boolean;

  constructor(private config: ConfigService) {
    const accountSid = this.config.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.config.get<string>('TWILIO_AUTH_TOKEN');
    this.whatsappFrom = this.config.get<string>('TWILIO_WHATSAPP_FROM') ?? '';
    this.smsFrom = this.config.get<string>('TWILIO_SMS_FROM') ?? '';
    this.isConfigured = Boolean(accountSid && authToken);

    // Si no hay credenciales (ej. en desarrollo local sin cuenta de Twilio
    // configurada todavía), no se crea el cliente. Cada envío se omite con
    // un log claro en vez de tumbar la petición que lo disparó.
    if (this.isConfigured) {
      this.client = new Twilio(accountSid, authToken);
    } else {
      this.logger.warn(
        'Twilio no está configurado (faltan TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN en .env). ' +
          'Las notificaciones por WhatsApp/SMS se omitirán hasta que se configuren.',
      );
    }
  }

  private buildMessage(payload: AssignmentNotificationPayload): string {
    const lines = [
      `Hola ${payload.memberName},`,
      `Se te ha asignado servir en *${payload.ministryName}* el ${payload.date}.`,
      `Parte: ${payload.role}.`,
    ];
    if (payload.notes) {
      lines.push(`Nota: ${payload.notes}`);
    }
    lines.push('— Iglesia Nueva Esperanza');
    return lines.join('\n');
  }

  async sendWhatsApp(payload: AssignmentNotificationPayload): Promise<void> {
    if (!this.isConfigured || !this.client) {
      throw new Error('Twilio no está configurado; no se puede enviar WhatsApp.');
    }
    if (!payload.toPhone) {
      throw new Error('El miembro no tiene un teléfono registrado.');
    }
    try {
      await this.client.messages.create({
        from: this.whatsappFrom,
        to: `whatsapp:${payload.toPhone}`,
        body: this.buildMessage(payload),
      });
    } catch (error) {
      this.logger.error(`Error enviando WhatsApp a ${payload.toPhone}: ${(error as Error).message}`);
      throw error;
    }
  }

  async sendSms(payload: AssignmentNotificationPayload): Promise<void> {
    if (!this.isConfigured || !this.client) {
      throw new Error('Twilio no está configurado; no se puede enviar SMS.');
    }
    if (!payload.toPhone) {
      throw new Error('El miembro no tiene un teléfono registrado.');
    }
    try {
      await this.client.messages.create({
        from: this.smsFrom,
        to: payload.toPhone,
        body: this.buildMessage(payload),
      });
    } catch (error) {
      this.logger.error(`Error enviando SMS a ${payload.toPhone}: ${(error as Error).message}`);
      throw error;
    }
  }
}
