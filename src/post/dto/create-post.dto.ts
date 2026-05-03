import { IsString, IsNotEmpty, IsOptional, IsArray, IsEnum } from 'class-validator';
import { PostType, PostStatus } from '@prisma/client';

export class CreatePostDto {
  @IsString()
  @IsOptional()
  content?: string;

  @IsEnum(PostType)
  @IsOptional()
  type?: PostType = PostType.NORMAL;

  @IsEnum(PostStatus)
  @IsOptional()
  status?: PostStatus = PostStatus.PUBLISHED;

  @IsOptional()
  @IsArray()
  medias?: Array<{
    url: string;
    mediaType: 'IMAGE' | 'VIDEO';
    width?: number;
    height?: number;
    size?: number;
  }>;

  @IsOptional()
  isSponsored?: boolean = false;
}
