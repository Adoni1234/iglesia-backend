import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateSermonDto {
  @IsString()
  title: string;

  @IsString()
  series: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  videoId?: string;
}
