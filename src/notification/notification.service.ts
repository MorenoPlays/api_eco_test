import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { NotificationType } from '@prisma/client';
import { NotificationsGateway } from '../websocket/notifications/notifications.gateway';

@Injectable()
export class NotificationService {
  constructor(
    private prisma: PrismaService,
    private moduleRef: ModuleRef,
  ) {}

  private getNotificationsGateway(): NotificationsGateway | null {
    try {
      return this.moduleRef.get(NotificationsGateway, { strict: false });
    } catch {
      return null;
    }
  }

  async create(createNotificationDto: CreateNotificationDto) {
    try {
      const notification = await this.prisma.notification.create({
        data: {
          userId: createNotificationDto.userId ,
          title: createNotificationDto.title,
          message: createNotificationDto.message,
          type: createNotificationDto.type,
          content: `${createNotificationDto.title}: ${createNotificationDto.message}`,
          isRead: false,
        },
      });

      this.getNotificationsGateway()?.sendNotificationToUser(
        notification.userId,
        notification,
      );

      return {
        success: true,
        data: notification,
        message: 'Notificação criada com sucesso',
      };
    } catch (error) {
      throw new BadRequestException('Erro ao criar notificação');
    }
  }

  async findAll(userId: string, page: number = 1, limit: number = 20) {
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
      success: true,
      data: notifications,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getUnreadNotifications(userId: string) {
    const notifications = await this.prisma.notification.findMany({
      where: { userId, isRead: false },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return {
      success: true,
      count: notifications.length,
      data: notifications,
    };
  }

  async findOne(id: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({ where: { id } });

    if (!notification) throw new NotFoundException('Notificação não encontrada');
    if (notification.userId !== userId) throw new ForbiddenException('Sem permissão');

    return { success: true, data: notification };
  }

  async update(id: string, userId: string, updateNotificationDto: UpdateNotificationDto) {
    const notification = await this.prisma.notification.findUnique({ where: { id } });

    if (!notification) throw new NotFoundException('Notificação não encontrada');
    if (notification.userId !== userId) throw new ForbiddenException('Sem permissão');

    try {
      const updated = await this.prisma.notification.update({
        where: { id },
        data: updateNotificationDto,
      });

      return { success: true, data: updated, message: 'Notificação atualizada com sucesso' };
    } catch (error) {
      throw new BadRequestException('Erro ao atualizar notificação');
    }
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({ where: { id } });

    if (!notification) throw new NotFoundException('Notificação não encontrada');
    if (notification.userId !== userId) throw new ForbiddenException('Sem permissão');

    const updated = await this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    return { success: true, data: updated, message: 'Notificação marcada como lida' };
  }

  async markAllAsRead(userId: string) {
    const result = await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    return {
      success: true,
      updated: result.count,
      message: `${result.count} notificações marcadas como lidas`,
    };
  }

  async remove(id: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({ where: { id } });

    if (!notification) throw new NotFoundException('Notificação não encontrada');
    if (notification.userId !== userId) throw new ForbiddenException('Sem permissão');

    await this.prisma.notification.delete({ where: { id } });

    return { success: true, message: 'Notificação deletada com sucesso' };
  }

  async deleteAll(userId: string) {
    const result = await this.prisma.notification.deleteMany({ where: { userId } });

    return {
      success: true,
      deleted: result.count,
      message: `${result.count} notificações deletadas`,
    };
  }

  async countUnread(userId: string) {
    const count = await this.prisma.notification.count({
      where: { userId, isRead: false },
    });

    return { success: true, count };
  }

  async findByType(userId: string, type: NotificationType, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId, type },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip,
      }),
      this.prisma.notification.count({ where: { userId, type } }),
    ]);

    return {
      success: true,
      data: notifications,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
}