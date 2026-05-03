import { IsString, IsBoolean, IsOptional, IsNumber, IsObject } from 'class-validator';

export class CreateStoryImageDto {
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsNumber()
  order?: number;

  @IsObject()
  styles: {
    text: string;
    bgColor: string;
    align: string;
    bold: boolean;
    italic: boolean;
    fontSize: string;
    font: string;
  };
}