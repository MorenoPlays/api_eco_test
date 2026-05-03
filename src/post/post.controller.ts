import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('posts')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post()
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createPostDto: CreatePostDto, @Request() req: any) {
    const authorId = req.user.id;
    return this.postService.create(createPostDto, authorId);
  }

  @Post(':id/save')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  savePost(@Param('id') id: string, @Request() req: any) {
    return this.postService.savePost(id, req.user.id);
  }

  @Get('saved')
  @UseGuards(AuthGuard)
  getSavedPosts(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Request() req: any,
  ) {
    return this.postService.getSavedPosts(
      req.user.id,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get(':id/saved')
  @UseGuards(AuthGuard)
  isPostSaved(@Param('id') id: string, @Request() req: any) {
    return this.postService.isPostSaved(id, req.user.id);
  }

  @Get('my-posts')
  @UseGuards(AuthGuard)
  getMyPosts(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Request() req: any,
  ) {
    const userId = req.user.id;
    return this.postService.getMyPosts(userId, parseInt(page), parseInt(limit));
  }

  @Get('posts_by_followers')
  @UseGuards(AuthGuard)
  getPostsByFollowers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Request() req: any,
  ) {
    const userId = req.user.id;
    return this.postService.getPostsByFollowers(
      userId,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get('posts_by_followers/:id')
  @UseGuards(AuthGuard)
  getPostsById(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Param('id') id: string,
  ) {
    return this.postService.getPostsById(id, parseInt(page), parseInt(limit));
  }

  @Get('feed')
  @UseGuards(AuthGuard)
  getFeed(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Request() req: any,
  ) {
    const userId = req.user.id;
    return this.postService.getFeed(userId, parseInt(page), parseInt(limit));
  }

  @Get('explore')
  @UseGuards(AuthGuard)
  explore(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Request() req: any,
  ) {
    return this.postService.explore(
      parseInt(page),
      parseInt(limit),
      req.user.id,
    );
  }

  @Get()
  findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.postService.findAll(parseInt(page), parseInt(limit));
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postService.findOne(id);
  }

  

  @Patch(':id')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id') id: string,
    @Body() updatePostDto: UpdatePostDto,
    @Request() req: any,
  ) {
    const authorId = req.user.id;
    return this.postService.update(id, updatePostDto, authorId);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @Request() req: any) {
    const authorId = req.user.id;
    return this.postService.remove(id, authorId);
  }

  @Get(':id/posts')
  @UseGuards(AuthGuard)
  getUserPosts(
    @Param('id') id: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.postService.getPostsById(id, parseInt(page), parseInt(limit));
  }
}
