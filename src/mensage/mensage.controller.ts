import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { MensageService } from './mensage.service';
import { CreateMensageDto } from './dto/create-mensage.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('messages')
@UseGuards(AuthGuard)
export class MensageController {
  constructor(private readonly mensageService: MensageService) {}

  /**
   * POST /messages
   * Enviar nova mensagem
   */
  @Post()
  async create(@Request() req, @Body() createMensageDto: CreateMensageDto) {
    const senderId = req.user.id;
    return this.mensageService.create(senderId, createMensageDto);
  }

  /**
   * GET /messages/conversations
   * Listar todas as conversas do usuário
   */
  @Get('conversations')
  async findAllConversations(
    @Request() req,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    const userId = req.user.id;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 20));

    return this.mensageService.findAllConversations(userId, pageNum, limitNum);
  }

  /**
   * GET /messages/unread
   * Obter mensagens não lidas
   */
  @Get('unread')
  async getUnread(@Request() req, @Query('limit') limit: string = '50') {
    const userId = req.user.id;
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 50));

    return this.mensageService.getUnreadMessages(userId, limitNum);
  }

  /**
   * GET /messages/count/unread
   * Contar mensagens não lidas
   */
  @Get('count/unread')
  async countUnread(@Request() req) {
    const userId = req.user.id;
    return this.mensageService.countUnread(userId);
  }

  /**
   * GET /messages/with/:otherUserId
   * Obter histórico de mensagens com um usuário
   */
  @Get('with/:otherUserId')
  async findConversation(
    @Request() req,
    @Param('otherUserId') otherUserId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
  ) {
    const userId = req.user.id;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 50));

    return this.mensageService.findConversation(userId, otherUserId, pageNum, limitNum);
  }

  /**
   * GET /messages/:id
   * Obter uma mensagem específica
   */
  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    const userId = req.user.id;
    return this.mensageService.findOne(id, userId);
  }

  /**
   * PATCH /messages/:id/read
   * Marcar mensagem como lida
   */
  @Patch(':id/read')
  async markAsRead(@Request() req, @Param('id') id: string) {
    const userId = req.user.id;
    return this.mensageService.markAsRead(id, userId);
  }

  /**
   * PATCH /messages/bulk/read
   * Marcar múltiplas mensagens como lidas
   */
  @Patch('bulk/read')
  async markMultipleAsRead(@Request() req, @Body() body: { messageIds: string[] }) {
    const userId = req.user.id;
    return this.mensageService.markMultipleAsRead(userId, body.messageIds);
  }

  /**
   * DELETE /messages/:id
   * Deletar mensagem
   */
  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    const userId = req.user.id;
    return this.mensageService.remove(id, userId);
  }
}
