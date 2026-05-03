import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { VerificationService } from './verification.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserType } from '@prisma/client';
import { PaginationDto } from '../user/dto/pagination.dto';

class ApproveDto {
  message?: string;
}

class RejectDto {
  reason: string;
}

@Controller('verifications')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserType.ADMIN)
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) { }

  /** GET /verifications?page=1&limit=10&search=nome */
  @Get()
  findAll(
    @Query() pagination: PaginationDto,
    @Query('search') search?: string,
  ) {
    return this.verificationService.findAll(pagination, search);
  }

  /** GET /verifications/stats */
  @Get('stats')
  stats() {
    return this.verificationService.stats();
  }

  /** GET /verifications/:id */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.verificationService.findOne(id);
  }

  /** PATCH /verifications/:id/approve */
  @Patch(':id/approve')
  @HttpCode(HttpStatus.OK)
  approve(@Param('id') id: string, @Body() body: ApproveDto) {
    return this.verificationService.approve(id, body.message);
  }

  /** PATCH /verifications/:id/reject */
  @Patch(':id/reject')
  @HttpCode(HttpStatus.OK)
  reject(@Param('id') id: string, @Body() body: RejectDto) {
    return this.verificationService.reject(id, body.reason);
  }
}
