import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreatePastorDto {
  @IsString()
  name: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
