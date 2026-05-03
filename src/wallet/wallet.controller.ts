import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Request,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WalletService } from './wallet.service';
import { WithdrawalRequestDto } from './dto/withdrawal-request.dto';
import { PaginationDto } from '../user/dto/pagination.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserType } from '@prisma/client';

@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) { }

  @Get('me')
  @UseGuards(AuthGuard)
  getMyWallet(@Request() req: any) {
    return this.walletService.getMyWallet(req.user.id);
  }

  @Get(':id')
  getWallet(@Param('id') id: string) {
    return this.walletService.getWalletById(id);
  }

  @Get('admin/stats')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  getAdminStats() {
    return this.walletService.getAdminStats();
  }

  @Get('admin/transactions')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  getAllTransactions(@Query() pagination: PaginationDto) {
    return this.walletService.getAllTransactions(pagination);
  }

  // ==================== TRANSACTIONS ====================

  @Get('me/transactions')
  @UseGuards(AuthGuard)
  getTransactions(@Request() req: any, @Query() pagination: PaginationDto) {
    return this.walletService.getTransactions(req.user.id, pagination);
  }

  // ==================== WITHDRAWALS ====================

  @Post('withdrawals/request')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  requestWithdrawal(
    @Request() req: any,
    @Body() withdrawalRequestDto: WithdrawalRequestDto
  ) {
    return this.walletService.requestWithdrawal(req.user.id, withdrawalRequestDto);
  }

  @Get('me/withdrawals')
  @UseGuards(AuthGuard)
  getMyWithdrawals(@Request() req: any, @Query() pagination: PaginationDto) {
    return this.walletService.getWithdrawals(req.user.id, pagination);
  }

  @Patch('withdrawals/:id/approve')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  approveWithdrawal(@Param('id') id: string) {
    return this.walletService.approveWithdrawal(id);
  }

  @Patch('withdrawals/:id/complete')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  completeWithdrawal(@Param('id') id: string) {
    return this.walletService.completeWithdrawal(id);
  }

  @Patch('withdrawals/:id/reject')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  rejectWithdrawal(@Param('id') id: string) {
    return this.walletService.rejectWithdrawal(id);
  }
}
