import { IsString, MinLength } from 'class-validator';

export class UpdateFcmTokenDto {
  @IsString()
  @MinLength(10)
  token: string;
}
