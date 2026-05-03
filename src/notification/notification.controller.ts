import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  UseGuards,
  Request,
  Query,
  Body,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('notifications')
@UseGuards(AuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  /**
   * GET /notifications
   * Obter todas as notificações do usuário autenticado
   */
  @Get()
  async findAll(
    @Request() req,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    const userId = req.user.id;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 20));

    return this.notificationService.findAll(userId, pageNum, limitNum);
  }

  /**
   * GET /notifications/unread
   * Obter notificações não lidas
   */
  @Get('unread')
  async getUnread(@Request() req) {
    const userId = req.user.id;
    return this.notificationService.getUnreadNotifications(userId);
  }

  /**
   * GET /notifications/count/unread
   * Contar notificações não lidas
   */
  @Get('count/unread')
  async countUnread(@Request() req) {
    const userId = req.user.id;
    return this.notificationService.countUnread(userId);
  }

  /**
   * GET /notifications/type/:type
   * Buscar notificações por tipo
   */
  @Get('type/:type')
  async findByType(
    @Request() req,
    @Param('type') type: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    const userId = req.user.id;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 20));

    return this.notificationService.findByType(userId, type as any, pageNum, limitNum);
  }

  /**
   * GET /notifications/:id
   * Obter uma notificação específica
   */
  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    const userId = req.user.id;
    return this.notificationService.findOne(id, userId);
  }

  /**
   * PATCH /notifications/:id
   * Atualizar notificação
   */
  @Patch(':id')
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateNotificationDto: UpdateNotificationDto,
  ) {
    const userId = req.user.id;
    return this.notificationService.update(id, userId, updateNotificationDto);
  }

  /**
   * PATCH /notifications/:id/read
   * Marcar notificação como lida
   */
  @Patch(':id/read')
  async markAsRead(@Request() req, @Param('id') id: string) {
    const userId = req.user.id;
    return this.notificationService.markAsRead(id, userId);
  }

  /**
   * PATCH /notifications/read-all
   * Marcar todas as notificações como lidas
   */
  @Patch('bulk/read-all')
  async markAllAsRead(@Request() req) {
    const userId = req.user.id;
    return this.notificationService.markAllAsRead(userId);
  }

  /**
   * DELETE /notifications/:id
   * Deletar notificação
   */
  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    const userId = req.user.id;
    return this.notificationService.remove(id, userId);
  }

  /**
   * DELETE /notifications
   * Deletar todas as notificações do usuário
   */
  @Delete()
  async deleteAll(@Request() req) {
    const userId = req.user.id;
    return this.notificationService.deleteAll(userId);
  }
}
