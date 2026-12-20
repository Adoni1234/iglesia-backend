import { IsBoolean, IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateSiteContentDto {
  @IsOptional()
  @IsString()
  verseText?: string;

  @IsOptional()
  @IsString()
  verseReference?: string;

  @IsOptional()
  @IsBoolean()
  isLive?: boolean;

  @IsOptional()
  @IsString()
  nextStreamLabel?: string;

  @IsOptional()
  @IsUrl()
  youtubeChannelUrl?: string;
}
