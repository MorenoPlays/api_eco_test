import { IsString, IsUUID, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class CreateMensageDto {
  @IsNotEmpty()
  @IsUUID()
  recipientId: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  content: string;
}
