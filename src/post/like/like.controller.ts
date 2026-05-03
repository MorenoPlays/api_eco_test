import {
  Controller,
  Post,
  Delete,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LikeService } from './like.service';
import { AuthGuard } from '../../auth/auth.guard';

@Controller('posts')
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  @Post(':id/likes')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  likePost(@Param('id') postId: string, @Request() req: any) {
    const userId = req.user.id;
    return this.likeService.likePost(postId, userId);
  }

  @Delete(':id/likes')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  unlikePost(@Param('id') postId: string, @Request() req: any) {
    const userId = req.user.id;
    return this.likeService.unlikePost(postId, userId);
  }
}

@Controller('comments')
export class CommentLikeController {
  constructor(private readonly likeService: LikeService) {}

  @Post(':id/likes')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  likeComment(@Param('id') commentId: string, @Request() req: any) {
    const userId = req.user.id;
    return this.likeService.likeComment(commentId, userId);
  }

  @Delete(':id/likes')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  unlikeComment(@Param('id') commentId: string, @Request() req: any) {
    const userId = req.user.id;
    return this.likeService.unlikeComment(commentId, userId);
  }
}
