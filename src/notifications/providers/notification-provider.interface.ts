export interface AssignmentNotificationPayload {
  toPhone?: string | null;
  memberName: string;
  ministryName: string;
  role: string;
  date: string;
  notes?: string | null;
  /** Token de FCM del dispositivo del miembro, si tiene uno registrado. */
  fcmToken?: string | null;
}

export interface NotificationProvider {
  sendWhatsApp(payload: AssignmentNotificationPayload): Promise<void>;
  sendSms(payload: AssignmentNotificationPayload): Promise<void>;
}
