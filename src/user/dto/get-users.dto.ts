import { IsOptional, IsString, IsEnum } from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { UserType, UserStatus } from '@prisma/client';

export class GetUsersDto extends PaginationDto {
    @IsOptional()
    @IsEnum(UserType)
    role?: UserType;

    @IsOptional()
    @IsEnum(UserStatus)
    status?: UserStatus;
}
