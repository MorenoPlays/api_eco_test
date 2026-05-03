import {
  IsString,
  MinLength,
  MaxLength,
  IsNumber,
  Min,
  IsOptional,
  IsUrl,
  IsArray,
} from 'class-validator';

export class UpdateEbookDto {
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Título deve ter no mínimo 3 caracteres' })
  @MaxLength(200, { message: 'Título não pode ter mais de 200 caracteres' })
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(10, { message: 'Descrição deve ter no mínimo 10 caracteres' })
  @MaxLength(2000, { message: 'Descrição não pode ter mais de 2000 caracteres' })
  description?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Cover URL inválida' })
  coverUrl?: string;

  @IsOptional()
  @IsUrl({}, { message: 'File URL inválida' })
  fileUrl?: string;

  @IsOptional()
  @IsNumber()
  @Min(1, { message: 'Quantidade de páginas deve ser no mínimo 1' })
  pageCount?: number;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Preço deve ser um número' })
  @Min(0.01, { message: 'Preço deve ser no mínimo 0.01' })
  price?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Preço com desconto deve ser um número' })
  @Min(0, { message: 'Preço com desconto deve ser no mínimo 0' })
  discountPrice?: number;

  @IsOptional()
  @IsArray()
  categoryIds?: string[];
}
