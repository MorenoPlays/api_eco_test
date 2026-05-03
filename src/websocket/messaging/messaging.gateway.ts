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
import { MessagingService } from './messaging.service';
import { AuthService } from '../../auth/auth.service';
import { Injectable } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: 'messaging',
})
@Injectable()
export class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // Armazenar conexões ativas {userId: socketId}
  private activeSockets = new Map<string, string>();

  constructor(
    private messagingService: MessagingService,
    private authService: AuthService,
  ) { }

  /**
   * Quando um cliente se conecta
   */
  async handleConnection(client: Socket) {
    try {
      // Extrair token do handshake
      const token = client.handshake.auth.token;
      if (!token) {
        client.disconnect();
        return;
      }

      // Verificar se token é válido
      const decoded = this.authService.validateToken(token);
      if (!decoded) {
        client.disconnect();
        return;
      }

      const userId = decoded.id;
      client.data.userId = userId;
      this.activeSockets.set(userId, client.id);

      this.server.emit('userOnline', { userId, status: 'online' });
    } catch (error) {
      console.error('Erro ao conectar:', error);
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
      this.server.emit('userOffline', { userId, status: 'offline' });
    }
  }

  /**
   * Enviar mensagem privada para outro usuário
   */
  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { recipientId: string; content: string },
  ) {
    try {
      const senderId = client.data.userId;
      const { recipientId, content } = payload;

      // Validar
      if (!recipientId || !content) {
        client.emit('error', { message: 'userId e content são obrigatórios' });
        return;
      }

      // Salvar mensagem no banco
      const message = await this.messagingService.createMessage({
        senderId,
        recipientId,
        content,
      });

      // Enviar para o destinatário se estiver online
      const recipientSocketId = this.activeSockets.get(recipientId);
      if (recipientSocketId) {
        this.server.to(recipientSocketId).emit('newMessage', {
          id: message.id,
          senderId: message.senderId,
          content: message.content,
          timestamp: message.createdAt,
          senderProfile: message.sender?.profile,
        });
      }

      // Confirmação para o remetente
      client.emit('messageSent', {
        id: message.id,
        status: 'sent',
        timestamp: message.createdAt,
      });
    } catch (error) {
      client.emit('error', { message: 'Erro ao enviar mensagem' });
      console.error('Erro ao enviar mensagem:', error);
    }
  }

  /**
   * Obter conversas do usuário
   */
  @SubscribeMessage('getConversations')
  async handleGetConversations(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { page?: number; limit?: number },
  ) {
    try {
      const userId = client.data.userId;
      const { page = 1, limit = 20 } = payload || {};

      const conversations = await this.messagingService.getConversations(
        userId,
        page,
        limit,
      );

      client.emit('conversationsList', conversations);
    } catch (error) {
      client.emit('error', { message: 'Erro ao obter conversas' });
      console.error('Erro ao obter conversas:', error);
    }
  }

  /**
   * Obter histórico de mensagens com um usuário
   */
  @SubscribeMessage('getMessageHistory')
  async handleGetMessageHistory(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string; page?: number; limit?: number },
  ) {
    try {
      const currentUserId = client.data.userId;
      const { userId, page = 1, limit = 50 } = payload;

      const messages = await this.messagingService.getMessageHistory(
        currentUserId,
        userId,
        page,
        limit,
      );

      client.emit('messageHistory', messages);
    } catch (error) {
      client.emit('error', { message: 'Erro ao obter histórico' });
      console.error('Erro ao obter histórico:', error);
    }
  }

  /**
   * Marcar mensagens como lidas
   */
  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string },
  ) {
    try {
      const userId = client.data.userId;
      await this.messagingService.markAsRead(userId, payload.conversationId);

      client.emit('markedAsRead', { conversationId: payload.conversationId });
    } catch (error) {
      console.error('Erro ao marcar como lido:', error);
    }
  }

  /**
   * Digitar indicador (typing...)
   */
  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { recipientId: string; isTyping: boolean },
  ) {
    const userId = client.data.userId;
    const recipientSocketId = this.activeSockets.get(payload.recipientId);

    if (recipientSocketId) {
      this.server.to(recipientSocketId).emit('userTyping', {
        userId,
        isTyping: payload.isTyping,
      });
    }
  }

  /**
   * Obter usuários online
   */
  @SubscribeMessage('getOnlineUsers')
  handleGetOnlineUsers(@ConnectedSocket() client: Socket) {
    const onlineUsers = Array.from(this.activeSockets.keys());
    client.emit('onlineUsers', { users: onlineUsers });
  }
}
