import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMensageDto } from './dto/create-mensage.dto';
import { UpdateMensageDto } from './dto/update-mensage.dto';
import { MessageStatus } from '@prisma/client';

@Injectable()
export class MensageService {
  constructor(private prisma: PrismaService) {}

  /**
   * Enviar mensagem
   */
  async create(senderId: string, createMensageDto: CreateMensageDto) {
    const { recipientId, content } = createMensageDto;

    // Validar que não está enviando para si mesmo
    if (senderId === recipientId) {
      throw new BadRequestException('Você não pode enviar mensagens para si mesmo');
    }

    // Validar que o destinatário existe
    const recipient = await this.prisma.user.findUnique({
      where: { id: recipientId },
    });

    if (!recipient) {
      throw new NotFoundException('Usuário destinatário não encontrado');
    }

    // Criar mensagem
    const message = await this.prisma.message.create({
      data: {
        senderId,
        recipientId,
        content,
        status: MessageStatus.SENT,
      },
      include: {
        sender: {
          select: {
            id: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
        recipient: {
          select: {
            id: true,
            profile: { select: { displayName: true } },
          },
        },
      },
    });

    return {
      success: true,
      data: message,
      message: 'Mensagem enviada com sucesso',
    };
  }

  /**
   * Obter todas as conversas do usuário
   */
  async findAllConversations(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    // Obter IDs únicos dos contatos (enviados e recebidos)
    const conversations = await this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId },
          { recipientId: userId },
        ],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        sender: {
          select: {
            id: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
        recipient: {
          select: {
            id: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
      },
    });

    // Agrupar por conversas únicas
    const conversationMap = new Map();
    for (const msg of conversations) {
      const otherUserId = msg.senderId === userId ? msg.recipientId : msg.senderId;
      if (!conversationMap.has(otherUserId)) {
        conversationMap.set(otherUserId, {
          otherUser: msg.senderId === userId ? msg.recipient : msg.sender,
          lastMessage: msg,
          unreadCount: 0,
        });
      }

      // Contar não lidas
      if (msg.recipientId === userId && msg.status !== MessageStatus.READ) {
        conversationMap.get(otherUserId).unreadCount += 1;
      }
    }

    const conversationsList = Array.from(conversationMap.values())
      .slice(skip, skip + limit);

    return {
      success: true,
      data: conversationsList,
      pagination: {
        total: conversationMap.size,
        page,
        limit,
        totalPages: Math.ceil(conversationMap.size / limit),
      },
    };
  }

  /**
   * Obter histórico de mensagens com um usuário
   */
  async findConversation(
    userId: string,
    otherUserId: string,
    page: number = 1,
    limit: number = 50,
  ) {
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where: {
          OR: [
            { senderId: userId, recipientId: otherUserId },
            { senderId: otherUserId, recipientId: userId },
          ],
        },
        orderBy: { createdAt: 'asc' },
        take: limit,
        skip,
        include: {
          sender: {
            select: {
              id: true,
              profile: { select: { displayName: true, avatarUrl: true } },
            },
          },
        },
      }),
      this.prisma.message.count({
        where: {
          OR: [
            { senderId: userId, recipientId: otherUserId },
            { senderId: otherUserId, recipientId: userId },
          ],
        },
      }),
    ]);

    return {
      success: true,
      data: messages,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Obter uma mensagem específica
   */
  async findOne(id: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: {
        sender: {
          select: {
            id: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
        recipient: {
          select: {
            id: true,
            profile: { select: { displayName: true } },
          },
        },
      },
    });

    if (!message) {
      throw new NotFoundException('Mensagem não encontrada');
    }

    // Validar que o usuário é sender ou recipient
    if (message.senderId !== userId && message.recipientId !== userId) {
      throw new ForbiddenException('Você não tem permissão para acessar esta mensagem');
    }

    return {
      success: true,
      data: message,
    };
  }

  /**
   * Marcar mensagem como lida
   */
  async markAsRead(id: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
    });

    if (!message) {
      throw new NotFoundException('Mensagem não encontrada');
    }

    // Só quem recebeu pode marcar como lida
    if (message.recipientId !== userId) {
      throw new ForbiddenException('Você não pode marcar esta mensagem como lida');
    }

    const updated = await this.prisma.message.update({
      where: { id },
      data: { status: MessageStatus.READ },
      include: {
        sender: {
          select: {
            id: true,
            profile: { select: { displayName: true } },
          },
        },
      },
    });

    return {
      success: true,
      data: updated,
    };
  }

  /**
   * Contar mensagens não lidas
   */
  async countUnread(userId: string) {
    const count = await this.prisma.message.count({
      where: {
        recipientId: userId,
        status: { not: MessageStatus.READ },
      },
    });

    return {
      success: true,
      unreadCount: count,
    };
  }

  /**
   * Obter mensagens não lidas
   */
  async getUnreadMessages(userId: string, limit: number = 50) {
    const messages = await this.prisma.message.findMany({
      where: {
        recipientId: userId,
        status: { not: MessageStatus.READ },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        sender: {
          select: {
            id: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
      },
    });

    return {
      success: true,
      count: messages.length,
      data: messages,
    };
  }

  /**
   * Marcar múltiplas mensagens como lidas
   */
  async markMultipleAsRead(userId: string, messageIds: string[]) {
    // Validar que todas as mensagens pertencem ao usuário
    const messages = await this.prisma.message.findMany({
      where: {
        id: { in: messageIds },
        recipientId: userId,
      },
    });

    if (messages.length !== messageIds.length) {
      throw new ForbiddenException('Algumas mensagens não pertencem a você');
    }

    const result = await this.prisma.message.updateMany({
      where: {
        id: { in: messageIds },
        recipientId: userId,
      },
      data: { status: MessageStatus.READ },
    });

    return {
      success: true,
      updated: result.count,
      message: `${result.count} mensagens marcadas como lidas`,
    };
  }

  /**
   * Deletar mensagem
   */
  async remove(id: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
    });

    if (!message) {
      throw new NotFoundException('Mensagem não encontrada');
    }

    // Só quem enviou pode deletar
    if (message.senderId !== userId) {
      throw new ForbiddenException('Você só pode deletar mensagens que enviou');
    }

    await this.prisma.message.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Mensagem deletada com sucesso',
    };
  }
}
