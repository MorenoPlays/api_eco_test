import { MediaType } from '@prisma/client';

export class PostMediaStoreEntity {
  id: string;
  postId: string;
  url: string;
  mediaType: MediaType;
  width?: number;
  height?: number;
  size?: number;
  order: number;
  createdAt: Date;
}

export class Store {
  id: string;
  authorId: string;
  mediaType?: MediaType;
  content?: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  viewsCount: number;
  medias?: PostMediaStoreEntity[];
}
