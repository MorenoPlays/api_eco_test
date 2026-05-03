import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Criar uma notificação
   */
  async createNotification(data: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    referenceId?: string; // ID do post, comentário, etc
    referenceType?: string; // 'POST', 'COMMENT', 'LIKE', etc
  }) {
    return await this.prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        referenceId: data.referenceId,
        referenceType: data.referenceType,
        content: `${data.title}: ${data.message}`,
        isRead: false,
      },
    });
  }

  /**
   * Obter todas as notificações de um usuário
   */
  async getNotifications(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip,
      }),
      this.prisma.notification.count({ where: { userId } }),
    ]);

    return {
      data: notifications,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Obter notificações não lidas
   */
  async getUnreadNotifications(userId: string) {
    return await this.prisma.notification.findMany({
      where: {
        userId,
        isRead: false,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  /**
   * Marcar notificação como lida
   */
  async markAsRead(notificationId: string, userId: string) {
    return await this.prisma.notification.update({
      where: {
        id: notificationId,
        userId, // Validar que pertence ao usuário
      },
      data: {
        isRead: true,
      },
    });
  }

  /**
   * Marcar todas as notificações como lidas
   */
  async markAllAsRead(userId: string) {
    return await this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });
  }

  /**
   * Deletar notificação
   */
  async deleteNotification(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (notification?.userId !== userId) {
      throw new Error('Você não tem permissão para deletar esta notificação');
    }

    return await this.prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  /**
   * Deletar todas as notificações de um usuário
   */
  async deleteAllNotifications(userId: string) {
    return await this.prisma.notification.deleteMany({
      where: { userId },
    });
  }

  /**
   * Contar notificações não lidas
   */
  async countUnreadNotifications(userId: string) {
    return await this.prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  }
}
