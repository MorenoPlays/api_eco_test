import { IsString, IsEnum, IsOptional, IsISO8601 } from 'class-validator';
import { AdStatus, AdPlacement } from '@prisma/client';

export class CreateAdDto {
  @IsString()
  userId: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsEnum(AdStatus)
  status?: AdStatus;

  @IsOptional()
  @IsEnum(AdPlacement)
  placement?: AdPlacement;

  @IsOptional()
  @IsString()
  link?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional() viewsCount?: number;

  @IsOptional() clicksCount?: number;

  @IsOptional()
  @IsISO8601()
  expiresAt?: string;
}
