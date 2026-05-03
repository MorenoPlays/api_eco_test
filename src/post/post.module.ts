import { Module } from '@nestjs/common';
import { PostService } from './post.service';
import { PostController } from './post.controller';
import { LikeService } from './like/like.service';
import { LikeController, CommentLikeController } from './like/like.controller';
import { CommentService } from './comment/comment.service';
import { CommentController, CommentRepliesController } from './comment/comment.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationModule } from 'src/notification/notification.module';

@Module({
  imports: [PrismaModule, NotificationModule],
  controllers: [PostController, LikeController, CommentLikeController, CommentController, CommentRepliesController],
  providers: [PostService, LikeService, CommentService],
  exports: [PostService, LikeService, CommentService],
})
export class PostModule {}
