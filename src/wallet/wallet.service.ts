import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { WithdrawalRequestDto } from './dto/withdrawal-request.dto';
import { PaginationDto, PaginatedResponse } from '../user/dto/pagination.dto';

@Injectable()
export class WalletService {
  constructor(private prisma: PrismaService) { }

  async createWallet(userId: string) {
    const existingWallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (existingWallet) {
      throw new BadRequestException('Usuário já possui uma carteira');
    }

    return this.prisma.wallet.create({
      data: {
        userId,
        balance: 0,
        totalEarned: 0,
        totalWithdrawn: 0,
      },
    });
  }

  async getMyWallet(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new NotFoundException('Carteira não encontrada');
    }

    return wallet;
  }

  async getWalletById(id: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { id },
    });

    if (!wallet) {
      throw new NotFoundException('Carteira não encontrada');
    }

    return wallet;
  }

  async addBalance(userId: string, amount: number, description: string) {
    if (amount <= 0) {
      throw new BadRequestException('Valor deve ser maior que zero');
    }

    let wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    // Criar carteira se não existir
    if (!wallet) {
      wallet = await this.createWallet(userId);
    }

    // Atualizar saldo
    const updatedWallet = await this.prisma.wallet.update({
      where: { userId },
      data: {
        balance: {
          increment: amount,
        },
        totalEarned: {
          increment: amount,
        },
      },
    });

    // Registrar transação
    await this.createTransaction(
      updatedWallet.id,
      'CREDIT',
      amount,
      description
    );

    return updatedWallet;
  }

  async deductBalance(userId: string, amount: number, description: string) {
    if (amount <= 0) {
      throw new BadRequestException('Valor deve ser maior que zero');
    }

    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new NotFoundException('Carteira não encontrada');
    }

    const balanceNum = typeof wallet.balance === 'number'
      ? wallet.balance
      : wallet.balance.toNumber();

    if (balanceNum < amount) {
      throw new BadRequestException('Saldo insuficiente');
    }

    // Atualizar saldo
    const updatedWallet = await this.prisma.wallet.update({
      where: { userId },
      data: {
        balance: {
          decrement: amount,
        },
      },
    });

    // Registrar transação
    await this.createTransaction(
      updatedWallet.id,
      'DEBIT',
      amount,
      description
    );

    return updatedWallet;
  }

  async getTransactions(
    userId: string,
    pagination: PaginationDto
  ): Promise<PaginatedResponse<any>> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new NotFoundException('Carteira não encontrada');
    }

    const [transactions, total] = await Promise.all([
      this.prisma.walletTransaction.findMany({
        where: { walletId: wallet.id },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      } as any),
      this.prisma.walletTransaction.count({
        where: { walletId: wallet.id },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: transactions,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async requestWithdrawal(userId: string, withdrawalRequestDto: WithdrawalRequestDto) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new NotFoundException('Carteira não encontrada');
    }

    const { amount } = withdrawalRequestDto;
    const balanceNum = typeof wallet.balance === 'number'
      ? wallet.balance
      : wallet.balance.toNumber();

    if (amount > balanceNum) {
      throw new BadRequestException('Saldo insuficiente para este saque');
    }

    const withdrawal = await this.prisma.withdrawal.create({
      data: {
        userId,
        amount,
        status: 'PENDING',
      },
    });

    // Registrar transação de saque pendente
    await this.createTransaction(
      wallet.id,
      'WITHDRAWAL_REQUEST',
      amount,
      `Solicitação de saque de R$ ${amount.toFixed(2)}`
    );

    return withdrawal;
  }

  async getWithdrawals(
    userId: string,
    pagination: PaginationDto
  ): Promise<PaginatedResponse<any>> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const [withdrawals, total] = await Promise.all([
      this.prisma.withdrawal.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.withdrawal.count({ where: { userId } }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: withdrawals,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async approveWithdrawal(withdrawalId: string) {
    const withdrawal = await this.prisma.withdrawal.findUnique({
      where: { id: withdrawalId },
    });

    if (!withdrawal) {
      throw new NotFoundException('Saque não encontrado');
    }

    if (withdrawal.status !== 'PENDING') {
      throw new BadRequestException('Este saque não pode ser aprovado');
    }

    const wallet = await this.prisma.wallet.findUnique({
      where: { userId: withdrawal.userId },
    });

    const balanceNum = typeof wallet!.balance === 'number'
      ? wallet!.balance
      : wallet!.balance.toNumber();

    const withdrawalAmount = typeof withdrawal.amount === 'number'
      ? withdrawal.amount
      : withdrawal.amount.toNumber();

    if (!wallet || balanceNum < withdrawalAmount) {
      throw new BadRequestException('Saldo insuficiente');
    }

    // Atualizar status do saque
    const approvedWithdrawal = await this.prisma.withdrawal.update({
      where: { id: withdrawalId },
      data: {
        status: 'PROCESSING',
      },
    });

    // Deduzir do saldo
    await this.prisma.wallet.update({
      where: { userId: withdrawal.userId },
      data: {
        balance: {
          decrement: withdrawalAmount,
        },
        totalWithdrawn: {
          increment: withdrawalAmount,
        },
      },
    });

    // Registrar transação
    await this.createTransaction(
      wallet!.id,
      'WITHDRAWAL_APPROVED',
      withdrawalAmount,
      `Saque aprovado de R$ ${withdrawalAmount.toFixed(2)}`
    );

    return approvedWithdrawal;
  }

  async completeWithdrawal(withdrawalId: string) {
    const withdrawal = await this.prisma.withdrawal.findUnique({
      where: { id: withdrawalId },
    });

    if (!withdrawal) {
      throw new NotFoundException('Saque não encontrado');
    }

    if (withdrawal.status !== 'PROCESSING') {
      throw new BadRequestException('Este saque não pode ser finalizado');
    }

    return this.prisma.withdrawal.update({
      where: { id: withdrawalId },
      data: {
        status: 'PAID',
      },
    });
  }

  async rejectWithdrawal(withdrawalId: string) {
    const withdrawal = await this.prisma.withdrawal.findUnique({
      where: { id: withdrawalId },
    });

    if (!withdrawal) {
      throw new NotFoundException('Saque não encontrado');
    }

    if (withdrawal.status !== 'PENDING') {
      throw new BadRequestException('Este saque não pode ser rejeitado');
    }

    const wallet = await this.prisma.wallet.findUnique({
      where: { userId: withdrawal.userId },
    });

    const withdrawalAmount = typeof withdrawal.amount === 'number'
      ? withdrawal.amount
      : withdrawal.amount.toNumber();

    // Registrar transação de rejeição
    await this.createTransaction(
      wallet!.id,
      'WITHDRAWAL_REJECTED',
      withdrawalAmount,
      `Saque rejeitado de R$ ${withdrawalAmount.toFixed(2)}`
    );

    return this.prisma.withdrawal.update({
      where: { id: withdrawalId },
      data: {
        status: 'REJECTED',
      },
    });
  }

  async getAdminStats() {
    const [purchases, pendingWithdrawals] = await Promise.all([
      this.prisma.purchase.findMany({
        where: { paymentStatus: 'PAID' },
        select: { amount: true, platformFee: true }
      }),
      this.prisma.withdrawal.count({
        where: { status: 'PENDING' }
      })
    ]);

    const totalRevenue = purchases.reduce((acc, p) => acc + Number(p.amount), 0);
    const platformRevenue = purchases.reduce((acc, p) => acc + Number(p.platformFee), 0);

    return {
      totalRevenue,
      platformRevenue,
      pendingWithdrawals
    };
  }

  async getAllTransactions(pagination: PaginationDto): Promise<PaginatedResponse<any>> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      this.prisma.walletTransaction.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          wallet: {
            include: { user: { include: { profile: true } } }
          }
        }
      }),
      this.prisma.walletTransaction.count()
    ]);

    return {
      data: transactions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  private async createTransaction(
    walletId: string,
    type: string,
    amount: number,
    description: string
  ) {
    return (this.prisma.walletTransaction.create as any)({
      data: {
        walletId,
        type,
        amount,
        description,
      },
    });
  }
}
