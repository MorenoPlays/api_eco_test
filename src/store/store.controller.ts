import { Controller, Get, Post, Delete, Param, Body, Request, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { StoreService } from './store.service';
import { AuthGuard } from '../auth/auth.guard';
import { CreateStoryImageDto } from './dto/create-store.dto';

@Controller('stories')
@UseGuards(AuthGuard)
export class StoreController {
  constructor(private readonly storyService: StoreService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Request() req: any, @Body() dto: CreateStoryImageDto) {
    return this.storyService.create(req.user.id, dto);
  }

  @Get('feed')
  getFeed(@Request() req: any) {
    return this.storyService.getFeed(req.user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @Request() req: any) {
    return this.storyService.remove(id, req.user.id);
  }
}