import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationsService } from './notifications.service';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: 'notifications',
})
@Injectable()
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // Armazenar conexões ativas {userId: socketId}
  private activeSockets = new Map<string, string>();

  constructor(
    private notificationsService: NotificationsService,
    private jwtService: JwtService,
  ) { }

  private validateToken(token: string) {
    try {
      const decoded = this.jwtService.verify(token);
      const { exp, iat, nbf, ...cleanPayload } = decoded;
      return cleanPayload;
    } catch {
      return null;
    }
  }

  /**
   * Quando um cliente se conecta
   */
  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      if (!token) {
        client.disconnect();
        return;
      }

      const decoded = this.validateToken(token);
      if (!decoded) {
        client.disconnect();
        return;
      }

      const userId = decoded.id;
      client.data.userId = userId;
      this.activeSockets.set(userId, client.id);


      // Enviar notificações não lidas
      const unreadNotifications =
        await this.notificationsService.getUnreadNotifications(userId);
      client.emit('unreadNotifications', {
        count: unreadNotifications.length,
        notifications: unreadNotifications,
      });
    } catch (error) {
      console.error('Erro ao conectar notificações:', error);
      client.disconnect();
    }
  }

  /**
   * Quando um cliente se desconecta
   */
  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      this.activeSockets.delete(userId);
    }
  }

  /**
   * Obter todas as notificações do usuário
   */
  @SubscribeMessage('getNotifications')
  async handleGetNotifications(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { page?: number; limit?: number },
  ) {
    try {
      const userId = client.data.userId;
      const { page = 1, limit = 20 } = payload || {};

      const notifications = await this.notificationsService.getNotifications(
        userId,
        page,
        limit,
      );

      client.emit('notificationsList', notifications);
    } catch (error) {
      client.emit('error', { message: 'Erro ao obter notificações' });
      console.error('Erro ao obter notificações:', error);
    }
  }

  /**
   * Marcar notificação como lida
   */
  @SubscribeMessage('markNotificationAsRead')
  async handleMarkAsRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { notificationId: string },
  ) {
    try {
      const userId = client.data.userId;
      await this.notificationsService.markAsRead(payload.notificationId, userId);

      client.emit('notificationRead', { notificationId: payload.notificationId });
    } catch (error) {
      client.emit('error', { message: 'Erro ao marcar notificação' });
      console.error('Erro ao marcar notificação:', error);
    }
  }

  /**
   * Marcar todas as notificações como lidas
   */
  @SubscribeMessage('markAllNotificationsAsRead')
  async handleMarkAllAsRead(@ConnectedSocket() client: Socket) {
    try {
      const userId = client.data.userId;
      await this.notificationsService.markAllAsRead(userId);

      client.emit('allNotificationsRead');
    } catch (error) {
      console.error('Erro ao marcar todas as notificações:', error);
    }
  }

  /**
   * Deletar notificação
   */
  @SubscribeMessage('deleteNotification')
  async handleDeleteNotification(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { notificationId: string },
  ) {
    try {
      const userId = client.data.userId;
      await this.notificationsService.deleteNotification(payload.notificationId, userId);

      client.emit('notificationDeleted', { notificationId: payload.notificationId });
    } catch (error) {
      client.emit('error', { message: 'Erro ao deletar notificação' });
      console.error('Erro ao deletar notificação:', error);
    }
  }

  /**
   * Método interno para enviar notificação para um usuário
   */
  sendNotificationToUser(userId: string, notification: any) {
    const socketId = this.activeSockets.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('newNotification', notification);
    }
  }

  /**
   * Método interno para enviar notificação para múltiplos usuários
   */
  sendNotificationToUsers(userIds: string[], notification: any) {
    userIds.forEach((userId) => {
      this.sendNotificationToUser(userId, notification);
    });
  }

  /**
   * Enviar notificação para todos os usuários
   */
  broadcastNotification(notification: any) {
    this.server.emit('broadcastNotification', notification);
  }
}
