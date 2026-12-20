import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateScheduleDto {
  @IsString()
  day: string;

  @IsString()
  name: string;

  @IsString()
  time: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
