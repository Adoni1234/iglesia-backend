import { IsBoolean, IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateAssignmentDto {
  @IsUUID()
  memberId: string;

  @IsUUID()
  ministryId: string;

  @IsDateString()
  date: string;

  @IsString()
  role: string;

  @IsOptional()
  @IsString()
  notes?: string;

  /** Si es true, además de crear la asignación se envía la notificación por WhatsApp/SMS de inmediato. */
  @IsOptional()
  @IsBoolean()
  notifyNow?: boolean;
}
