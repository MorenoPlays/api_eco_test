import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationService } from 'src/notification/notification.service';
import { NotificationType } from '@prisma/client';

@Injectable()
export class LikeService {
  constructor(private readonly prisma: PrismaService, private readonly notificationService: NotificationService) {}

  async likePost(postId: string, userId: string) {
    // Verificar se post existe
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException(`Post com ID ${postId} não encontrado`);
    }

    // Verificar se já existe like
    const existingLike = await this.prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (existingLike) {
      throw new BadRequestException('Você já curtiu este post');
    }

    // Criar like
    const like = await this.prisma.like.create({
      data: {
        userId,
        postId,
      },
      include:{
        user:{
          include:{
            profile:true
          }
        }
      }
    });

    // Incrementar contador
    await this.prisma.post.update({
      where: { id: postId },
      data: { likesCount: { increment: 1 } },
    });
    const notification = {
          
            userId: post.authorId,
          
            title: "Nova reação",
          
            
            message: `${like.user.profile?.displayName} curtiu seu post.`,
          
           
            type: NotificationType.LIKE
        }
    this.notificationService.create(notification);
    return like;
  }

  async unlikePost(postId: string, userId: string) {
    const like = await this.prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (!like) {
      throw new NotFoundException('Like não encontrado');
    }

    await this.prisma.like.delete({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    // Decrementar contador
    await this.prisma.post.update({
      where: { id: postId },
      data: { likesCount: { decrement: 1 } },
    });

    return { message: 'Like removido com sucesso' };
  }

  async likeComment(commentId: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException(`Comentário com ID ${commentId} não encontrado`);
    }

    const existingLike = await this.prisma.like.findUnique({
      where: {
        userId_commentId: {
          userId,
          commentId,
        },
      },
    });

    if (existingLike) {
      throw new BadRequestException('Você já curtiu este comentário');
    }

    const like = await this.prisma.like.create({
      data: {
        userId,
        commentId,
      },
    });

    await this.prisma.comment.update({
      where: { id: commentId },
      data: { likesCount: { increment: 1 } },
    });

    return like;
  }

  async unlikeComment(commentId: string, userId: string) {
    const like = await this.prisma.like.findUnique({
      where: {
        userId_commentId: {
          userId,
          commentId,
        },
      },
    });

    if (!like) {
      throw new NotFoundException('Like não encontrado');
    }

    await this.prisma.like.delete({
      where: {
        userId_commentId: {
          userId,
          commentId,
        },
      },
    });

    await this.prisma.comment.update({
      where: { id: commentId },
      data: { likesCount: { decrement: 1 } },
    });

    return { message: 'Like removido com sucesso' };
  }
}
