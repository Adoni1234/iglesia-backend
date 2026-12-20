import { PartialType, OmitType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateAssignmentDto } from './create-assignment.dto';

export class UpdateAssignmentDto extends PartialType(
  OmitType(CreateAssignmentDto, ['notifyNow'] as const),
) {
  /** Marca si el miembro ya realizó esta parte del servicio. */
  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}
