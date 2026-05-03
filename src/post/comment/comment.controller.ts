import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { AuthGuard } from '../../auth/auth.guard';

@Controller('posts')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Get(':postId/comments')
  getComments(
    @Param('postId') postId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.commentService.getComments(postId, parseInt(page), parseInt(limit));
  }

  @Post(':postId/comments')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  createComment(
    @Param('postId') postId: string,
    @Body() createCommentDto: CreateCommentDto,
    @Request() req: any,
  ) {
    const authorId = req.user.id;
    return this.commentService.createComment(postId, createCommentDto, authorId);
  }

  @Delete('comments/:id')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteComment(@Param('id') commentId: string, @Request() req: any) {
    const authorId = req.user.id;
    return this.commentService.deleteComment(commentId, authorId);
  }
}

@Controller('comments')
export class CommentRepliesController {
  constructor(private readonly commentService: CommentService) {}

  @Get(':id/replies')
  getReplies(@Param('id') commentId: string) {
    return this.commentService.getReplies(commentId);
  }

  @Post(':id/replies')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  replyComment(
    @Param('id') parentId: string,
    @Body() createCommentDto: CreateCommentDto,
    @Request() req: any,
  ) {
    const authorId = req.user.id;
    // TODO: Implementar lógica de reply corretamente
    return { message: 'Reply criado' };
  }
}
