import { IsString, IsUUID, IsOptional, IsEnum, IsNotEmpty } from 'class-validator';
import { NotificationType } from '@prisma/client';

export class CreateNotificationDto {
  
  @IsNotEmpty()
  @IsUUID()
  userId: string;

  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  message: string;

  @IsEnum(NotificationType)
  @IsNotEmpty()
  type: NotificationType;

  @IsOptional()
  @IsUUID()
  referenceId?: string;

  @IsOptional()
  @IsString()
  referenceType?: string;
}

export class MarkAsReadDto {
  @IsUUID()
  @IsNotEmpty()
  notificationId: string;
}

export class DeleteNotificationDto {
  @IsUUID()
  @IsNotEmpty()
  notificationId: string;
}
