import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AdsService } from './ads.service';
import { CreateAdDto } from './dto/create-ad.dto';
import { UpdateAdDto } from './dto/update-ad.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserType } from '@prisma/client';

@Controller('ads')
export class AdsController {
  constructor(private readonly adsService: AdsService) { }

  @Post()
  async create(@Body() createAdDto: CreateAdDto) {
    return await this.adsService.create(createAdDto);
  }

  @Get()
  async findAll() {
    return await this.adsService.findAll();
  }

  @Get('pending')
  async findAllPending() {
    return await this.adsService.findAllPending();
  }

  @Get('admin')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  async findAllForAdmin() {
    return await this.adsService.findAllForAdmin();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.adsService.findOne(id);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: 'ACTIVE' | 'REJECTED',
  ) {
    return await this.adsService.updateStatus(id, status);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateAdDto: UpdateAdDto) {
    return await this.adsService.update(id, updateAdDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.adsService.remove(id);
  }
}
