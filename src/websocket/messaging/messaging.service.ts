import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class MessagingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Criar uma nova mensagem
   */
  async createMessage(data: {
    senderId: string;
    recipientId: string;
    content: string;
  }) {
    return await this.prisma.message.create({
      data: {
        content: data.content,
        senderId: data.senderId,
        recipientId: data.recipientId,
        status: 'SENT',
      },
      include: {
        sender: {
          include: {
            profile: true,
          },
        },
        recipient: {
          include: {
            profile: true,
          },
        },
      },
    });
  }

  /**
   * Obter conversas de um usuário com paginação
   */
  async getConversations(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    // Obter todas as conversas únicas (com último usuário)
    const conversations = await this.prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { recipientId: userId }],
      },
      include: {
        sender: {
          include: {
            profile: true,
          },
        },
        recipient: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip,
    });

    // Agrupar por usuário único
    const conversationsMap = new Map();
    conversations.forEach((msg) => {
      const otherUserId = msg.senderId === userId ? msg.recipientId : msg.senderId;
      const otherUser = msg.senderId === userId ? msg.recipient : msg.sender;

      if (!conversationsMap.has(otherUserId)) {
        conversationsMap.set(otherUserId, {
          userId: otherUserId,
          userProfile: otherUser.profile,
          lastMessage: msg.content,
          lastMessageTime: msg.createdAt,
          unreadCount: msg.status === 'DELIVERED' && msg.recipientId === userId ? 1 : 0,
        });
      }
    });

    const totalConversations = conversationsMap.size;

    return {
      data: Array.from(conversationsMap.values()),
      total: totalConversations,
      page,
      limit,
      totalPages: Math.ceil(totalConversations / limit),
    };
  }

  /**
   * Obter histórico de mensagens entre dois usuários
   */
  async getMessageHistory(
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
        include: {
          sender: {
            include: {
              profile: true,
            },
          },
          recipient: {
            include: {
              profile: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip,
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
      data: messages,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Marcar mensagens como lidas
   */
  async markAsRead(userId: string, conversationUserId: string) {
    return await this.prisma.message.updateMany({
      where: {
        recipientId: userId,
        senderId: conversationUserId,
        status: { not: 'READ' },
      },
      data: {
        status: 'READ',
      },
    });
  }

  /**
   * Deletar uma mensagem
   */
  async deleteMessage(messageId: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
    });

    if (message?.senderId !== userId) {
      throw new Error('Você não tem permissão para deletar esta mensagem');
    }

    return await this.prisma.message.delete({
      where: { id: messageId },
    });
  }
}
