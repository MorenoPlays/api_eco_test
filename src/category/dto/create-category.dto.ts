import { IsString, IsNotEmpty, MinLength, MaxLength, IsOptional } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @MinLength(3, { message: 'Nome deve ter no mínimo 3 caracteres' })
  @MaxLength(50, { message: 'Nome não pode ter mais de 50 caracteres' })
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'Descrição não pode ter mais de 200 caracteres' })
  description?: string;

  @IsOptional()
  @IsString()
  icon?: string;
}
