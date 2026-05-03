import { PartialType } from '@nestjs/mapped-types';
import { CreateMensageDto } from './create-mensage.dto';

export class UpdateMensageDto extends PartialType(CreateMensageDto) {}

export class MarkAsReadDto {
  status: 'READ';
}

export class MarkMultipleAsReadDto {
  messageIds: string[];
}
