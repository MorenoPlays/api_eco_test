import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { FriendshipService } from './friendship.service';
import { CreateFriendshipDto } from './dto/create-friendship.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('friendship')
@UseGuards(AuthGuard)
export class FriendshipController {
  constructor(private readonly friendshipService: FriendshipService) {}

  /**
   * POST /friendship - Enviar solicitação de amizade
   */
  @Post()
  create(@Body() createFriendshipDto: CreateFriendshipDto, @Request() req) {
    return this.friendshipService.sendRequest(req.user.id, createFriendshipDto);
  }

  /**
   * GET /friendship/requests - Listar solicitações pendentes
   */
  @Get('requests')
  findPendingRequests(@Request() req) {
    return this.friendshipService.findPendingRequests(req.user.id);
  }

  @Get('suggestions')
  findSuggestions(@Request() req) {
    return this.friendshipService.findSuggestions(req.user.id);
  }

  /**
   * GET /friendship/friends - Listar amigos
   */
  @Get('friends')
  findFriends(@Request() req) {
    return this.friendshipService.findFriends(req.user.id);
  }

  /**
   * GET /friendship/status/:targetId - Verificar status de amizade
   */
  @Get('status/:targetId')
  checkStatus(@Param('targetId') targetId: string, @Request() req) {
    return this.friendshipService.checkFriendshipStatus(req.user.id, targetId);
  }

  /**
   * GET /friendship/:id - Obter amizade específica
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.friendshipService.findOne(id);
  }

  /**
   * PATCH /friendship/:id/accept - Aceitar solicitação
   */
  @Patch(':id/accept')
  accept(@Param('id') id: string, @Request() req) {
    return this.friendshipService.accept(id, req.user.id);
  }

  /**
   * PATCH /friendship/:id/reject - Rejeitar solicitação
   */
  @Patch(':id/reject')
  reject(@Param('id') id: string, @Request() req) {
    return this.friendshipService.reject(id, req.user.id);
  }

  /**
   * DELETE /friendship/:id - Remover amigo
   */
  @Delete(':id')
  removeFriend(@Param('id') id: string, @Request() req) {
    return this.friendshipService.removeFriend(id, req.user.id);
  }

  /**
   * PATCH /friendship/:id/block - Bloquear usuário
   */
  @Patch(':id/block')
  blockUser(@Param('id') id: string, @Request() req) {
    return this.friendshipService.blockUser(id, req.user.id);
  }
}
