import { IsOptional, IsString, IsEnum } from 'class-validator';
import { PaginationDto } from '../../user/dto/pagination.dto';
import { EbookStatus } from '@prisma/client';

export class GetEbooksPaginationDto extends PaginationDto {
    @IsOptional()
    @IsEnum(EbookStatus)
    status?: EbookStatus;

    @IsOptional()
    @IsString()
    categoryId?: string;
}
