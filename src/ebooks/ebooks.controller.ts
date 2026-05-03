import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EbooksService } from './ebooks.service';
import { CreateEbookDto } from './dto/create-ebook.dto';
import { GetEbooksPaginationDto } from './dto/get-ebooks-pagination.dto';
import { UpdateEbookDto } from './dto/update-ebook.dto';
import { PaginationDto } from '../user/dto/pagination.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('ebooks')
export class EbooksController {
  constructor(private readonly ebooksService: EbooksService) { }

  @Post()
  @UseGuards(AuthGuard)
  create(@Request() req: any, @Body() createEbookDto: CreateEbookDto) {
    return this.ebooksService.create(req.user.id, createEbookDto);
  }

  @Get()
  findAll(@Query() query: GetEbooksPaginationDto) {
    const { status, categoryId, search, ...pagination } = query;
    return this.ebooksService.findAll(pagination, { status, categoryId, search });
  }

  @Get('my-ebooks')
  @UseGuards(AuthGuard)
  getMyEbooks(@Request() req: any, @Query() pagination: PaginationDto) {
    return this.ebooksService.getMyEbooks(req.user.id, pagination);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ebooksService.findOne(id);
  }

  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.ebooksService.findBySlug(slug);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  update(
    @Param('id') id: string,
    @Request() req: any,
    @Body() updateEbookDto: UpdateEbookDto
  ) {
    return this.ebooksService.update(id, req.user.id, updateEbookDto);
  }

  @Post(':id/publish')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  publish(@Param('id') id: string, @Request() req: any) {
    return this.ebooksService.publish(id, req.user.id, req.user.userType);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  remove(@Param('id') id: string, @Request() req: any) {
    return this.ebooksService.remove(id, req.user.id);
  }

  // ==================== RATINGS ====================

  @Post(':id/ratings')
  @UseGuards(AuthGuard)
  addRating(
    @Param('id') id: string,
    @Request() req: any,
    @Body() body: { rating: number; review?: string }
  ) {
    return this.ebooksService.addRating(id, req.user.id, body.rating, body.review);
  }

  @Delete(':id/ratings')
  @UseGuards(AuthGuard)
  removeRating(@Param('id') id: string, @Request() req: any) {
    return this.ebooksService.removeRating(id, req.user.id);
  }

  @Get(':id/ratings')
  getRatings(@Param('id') id: string, @Query() pagination: PaginationDto) {
    return this.ebooksService.getRatings(id, pagination);
  }
}
