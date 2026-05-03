import { Injectable, ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFriendshipDto } from './dto/create-friendship.dto';
import { UpdateFriendshipDto } from './dto/update-friendship.dto';
import { NotificationService } from 'src/notification/notification.service';
import { NotificationType } from '@prisma/client';

@Injectable()
export class FriendshipService {
  constructor(private prisma: PrismaService, private notification: NotificationService) {}

  /**
   * Enviar solicitação de amizade
   */
  async sendRequest(userId: string, createFriendshipDto: CreateFriendshipDto) {
    const { targetId } = createFriendshipDto;

    // Validações
    if (userId === targetId) {
      throw new BadRequestException('Você não pode enviar solicitação para si mesmo');
    }

    // Verificar se o usuário alvo existe
    const targetUser = await this.prisma.user.findUnique({
      where: { id: targetId },
    });

    if (!targetUser) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Verificar se já existe uma solicitação
    const existingRequest = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId: userId, targetId },
          { requesterId: targetId, targetId: userId },
        ],
      },
    });

    if (existingRequest) {
      throw new BadRequestException('Já existe uma solicitação de amizade entre vocês');
    }

    // Criar solicitação
    const friendship = await this.prisma.friendship.create({
      data: {
        requesterId: userId,
        targetId,
        status: 'PENDING',
      },
      include: {
        requester: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
        target: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
    });
    const notification = {
              
                userId: targetId,
              
                title: "Novo pedido de amizade",
              
                
                message: `${friendship.requester.profile?.displayName} enviou um pedido de amizade.`,
              
               
                type: NotificationType.SYSTEM
            }
    this.notification.create(notification);
    return {
      success: true,
      data: friendship,
      message: 'Solicitação de amizade enviada',
    };
  }

  async findSuggestions(userId: string) {
    // Obter amigos atuais
    const friends = await this.prisma.friendship.findMany({
      where: {
        OR: [
          { requesterId: userId, status: 'ACCEPTED' },
          { targetId: userId, status: 'ACCEPTED' },
        ],
      },
      select: {
        requesterId: true,
        targetId: true,
      },
    });

    const friendIds = new Set(
      friends.flatMap((f) => [f.requesterId, f.targetId]).filter((id) => id !== userId),
    );

    // Obter sugestões (exemplo simples: usuários que não são amigos nem têm solicitação pendente)
    const suggestions = await this.prisma.user.findMany({
      where: {
        id: {
          notIn: Array.from(friendIds).concat(userId),
        },
      },
      select: {
        id: true,
        email: true,
        userType: true,
        profile: true,
      },
      take: 10, // Limitar número de sugestões
    });

    return {
      success: true,
      data: suggestions,
      total: suggestions.length,
    };
  }

  /**
   * Listar solicitações pendentes (para o usuário)
   */
  async findPendingRequests(userId: string) {
    const requests = await this.prisma.friendship.findMany({
      where: {
        targetId: userId,
        status: 'PENDING',
      },
      include: {
        requester: {
          select: {
            id: true,
            email: true,
            userType: true,
            status: true,
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: requests,
      total: requests.length,
    };
  }

  /**
   * Listar todos os amigos do usuário
   */
  async findFriends(userId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        OR: [
          { requesterId: userId, status: 'ACCEPTED' },
          { targetId: userId, status: 'ACCEPTED' },
        ],
      },
      include: {
        requester: {
          select: {
            id: true,
            email: true,
            userType: true,
            profile: true,
          },
        },
        target: {
          select: {
            id: true,
            email: true,
            userType: true,
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Mapear para formato consistente
    const friends = friendships.map((f) => ({
      ...f,
      friend: f.requesterId === userId ? f.target : f.requester,
    }));

    return {
      success: true,
      data: friends,
      total: friends.length,
    };
  }

  /**
   * Aceitar solicitação de amizade
   */
  async accept(id: string, userId: string) {
    // Verificar se a solicitação existe e pertence ao usuário
    const friendship = await this.prisma.friendship.findUnique({
      where: { id },
    });

    if (!friendship) {
      throw new NotFoundException('Solicitação não encontrada');
    }

    if (friendship.targetId !== userId) {
      throw new ForbiddenException('Você não pode aceitar esta solicitação');
    }

    if (friendship.status === 'BLOCKED') {
      throw new BadRequestException('Você bloqueou este usuário');
    }

    // Aceitar
    const updated = await this.prisma.friendship.update({
      where: { id },
      data: { status: 'ACCEPTED' },
      include: {
        requester: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
        target: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
    });

    const notification = {
              
                userId: updated.requesterId,
              
                title: "Pedido de amizade Aceite",
              
                
                message: `Seu pedido de amizade para ${updated.target.profile?.displayName} foi aceite`,
              
               
                type: NotificationType.SYSTEM
            }

    this.notification.create(notification)
    return {
      success: true,
      data: updated,
      message: 'Amizade aceita',
    };
  }

  /**
   * Rejeitar solicitação de amizade
   */
  async reject(id: string, userId: string) {
    // Verificar se a solicitação existe e pertence ao usuário
    const friendship = await this.prisma.friendship.findUnique({
      where: { id },
    });

    if (!friendship) {
      throw new NotFoundException('Solicitação não encontrada');
    }

    if (friendship.targetId !== userId) {
      throw new ForbiddenException('Você não pode rejeitar esta solicitação');
    }

    // Rejeitar deletando a solicitação
    await this.prisma.friendship.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Solicitação rejeitada',
    };
  }

  /**
   * Bloquear usuário
   */
  async blockUser(id: string, userId: string) {
    // Verificar se a solicitação existe
    const friendship = await this.prisma.friendship.findUnique({
      where: { id },
    });

    if (!friendship) {
      throw new NotFoundException('Relação não encontrada');
    }

    // Apenas o alvo pode bloquear o remetente
    if (friendship.targetId !== userId && friendship.requesterId !== userId) {
      throw new ForbiddenException('Você não tem permissão para bloquear este usuário');
    }

    // Bloquear
    const updated = await this.prisma.friendship.update({
      where: { id },
      data: { status: 'BLOCKED' },
      include: {
        requester: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
        target: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
    });

    return {
      success: true,
      data: updated,
      message: 'Usuário bloqueado',
    };
  }

  /**
   * Remover amigo
   */
  async removeFriend(id: string, userId: string) {
    // Verificar se a amizade existe
    const friendship = await this.prisma.friendship.findUnique({
      where: { id },
    });

    if (!friendship) {
      throw new NotFoundException('Amizade não encontrada');
    }

    // Verificar permissão
    if (friendship.requesterId !== userId && friendship.targetId !== userId) {
      throw new ForbiddenException('Você não pode remover esta amizade');
    }

    if (friendship.status !== 'ACCEPTED') {
      throw new BadRequestException('Apenas amizades aceitas podem ser removidas');
    }

    // Remover
    await this.prisma.friendship.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Amigo removido',
    };
  }

  /**
   * Obter uma amizade específica
   */
  async findOne(id: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: { id },
      include: {
        requester: {
          select: {
            id: true,
            email: true,
            userType: true,
            profile: true,
          },
        },
        target: {
          select: {
            id: true,
            email: true,
            userType: true,
            profile: true,
          },
        },
      },
    });

    if (!friendship) {
      throw new NotFoundException('Amizade não encontrada');
    }

    return {
      success: true,
      data: friendship,
    };
  }

  /**
   * Verificar status de amizade entre dois usuários
   */
  async checkFriendshipStatus(userId: string, targetUserId: string) {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId: userId, targetId: targetUserId },
          { requesterId: targetUserId, targetId: userId },
        ],
      },
    });

    if (!friendship) {
      return { success: true, data: { status: 'NONE' } };
    }

    return {
      success: true,
      data: {
        status: friendship.status,
        isSender: friendship.requesterId === userId,
      },
    };
  }
}
