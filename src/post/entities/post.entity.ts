import { Post as PrismaPost, PostMedia, PostType, PostStatus } from '@prisma/client';

export class PostEntity implements PrismaPost {
  id: string;
  authorId: string;
  type: PostType;
  status: PostStatus;
  content: string;
  isSponsored: boolean;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  viewsCount: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;

  medias?: PostMedia[];
}
