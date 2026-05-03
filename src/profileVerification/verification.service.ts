import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';
import { UserStatus, NotificationType } from '@prisma/client';
import { PaginationDto } from '../user/dto/pagination.dto';

@Injectable()
export class VerificationService {
  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  async requestVerification(userId: string, reason: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) throw new NotFoundException('Utilizador não encontrado');

    if (user.status === UserStatus.PENDING_VERIFICATION) {
      throw new BadRequestException('Já existe uma solicitação de verificação pendente');
    }

    if (user.profile?.isVerified) {
      throw new BadRequestException('A conta já está verificada');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.PENDING_VERIFICATION },
    });

    await this.notificationService.create({
      userId,
      title: '⏳ Solicitação Recebida',
      message: 'Recebemos a sua solicitação de verificação. Analisaremos em até 7 dias úteis.',
      type: NotificationType.SYSTEM,
    });

    return { message: 'Solicitação de verificação enviada com sucesso' };
  }

  async findAll(pagination: PaginationDto, search?: string) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const where: any = {
      status: UserStatus.PENDING_VERIFICATION,
      ...(search?.trim() && {
        OR: [
          { email: { contains: search.trim(), mode: 'insensitive' } },
          { profile: { displayName: { contains: search.trim(), mode: 'insensitive' } } },
          { profile: { username: { contains: search.trim(), mode: 'insensitive' } } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where, skip, take: limit,
        select: {
          id: true, email: true, phone: true, userType: true,
          status: true, isEmailVerified: true, createdAt: true,
          profile: {
            select: {
              displayName: true, username: true, avatarUrl: true,
              location: true, bio: true, companyName: true,
              occupation: true, isVerified: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data: users, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, email: true, phone: true, userType: true,
        status: true, isEmailVerified: true, createdAt: true,
        profile: true,
      },
    });
    if (!user) throw new NotFoundException(`Utilizador ${id} não encontrado`);
    return user;
  }

  async approve(id: string, message?: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, include: { profile: true } });
    if (!user) throw new NotFoundException(`Utilizador ${id} não encontrado`);

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        status: UserStatus.ACTIVE,
        profile: { update: { isVerified: true, verifiedAt: new Date() } },
      },
      include: { profile: true },
    });

    await this.notificationService.create({
      userId: id,
      title: '✅ Verificação Aprovada',
      message: message || `Olá, ${user.profile?.displayName ?? user.email}! A sua conta foi verificada.`,
      type: NotificationType.SYSTEM,
    });

    return updated;
  }

  async reject(id: string, reason: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, include: { profile: true } });
    if (!user) throw new NotFoundException(`Utilizador ${id} não encontrado`);

    const updated = await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.ACTIVE },
      include: { profile: true },
    });

    await this.notificationService.create({
      userId: id,
      title: '❌ Verificação Rejeitada',
      message: `Olá, ${user.profile?.displayName ?? user.email}! Verificação rejeitada. Motivo: ${reason}.`,
      type: NotificationType.SYSTEM,
    });

    return updated;
  }

  async stats() {
    const [pending, total] = await Promise.all([
      this.prisma.user.count({ where: { status: UserStatus.PENDING_VERIFICATION } }),
      this.prisma.user.count(),
    ]);
    return { pending, total };
  }
}