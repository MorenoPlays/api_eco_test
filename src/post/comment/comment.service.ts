import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { NotificationService } from 'src/notification/notification.service';
import { NotificationType } from '@prisma/client';

@Injectable()
export class CommentService {
  constructor(private readonly prisma: PrismaService, private readonly Notification: NotificationService) {}

  async createComment(postId: string, createCommentDto: CreateCommentDto, authorId: string) {
    // Verificar se post existe
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException(`Post com ID ${postId} não encontrado`);
    }

    // Verificar se comentário pai existe (se for reply)
    if (createCommentDto.parentId) {
      const parentComment = await this.prisma.comment.findUnique({
        where: { id: createCommentDto.parentId },
      });

      if (!parentComment || parentComment.postId !== postId) {
        throw new BadRequestException('Comentário pai não encontrado');
      }
    }

    const comment = await this.prisma.comment.create({
      data: {
        postId,
        authorId,
        content: createCommentDto.content,
        parentId: createCommentDto.parentId,
      },
      include: {
        author: {
          include: {
            profile: true,
          },
        },
        likes: true,
      },
    });

    // Incrementar contador no post
    await this.prisma.post.update({
      where: { id: postId },
      data: { commentsCount: { increment: 1 } },
    });

    const notification = {
      
        userId: post.authorId,
      
        title: "Novo comentário",
      
        
         message: `${comment.author.profile?.displayName} comentou no seu post.`,
      
       
        type: NotificationType.COMMENT
    }
    
    this.Notification.create(notification)
    return comment;
  }

  async getComments(postId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    // Verificar se post existe
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException(`Post com ID ${postId} não encontrado`);
    }

    const [comments, total] = await Promise.all([
      this.prisma.comment.findMany({
        where: {
          postId,
          parentId: null, // Apenas comentários principais
        },
        include: {
          author: {
            include: {
              profile: true,
            },
          },
          replies: {
            include: {
              author: {
                include: {
                  profile: true,
                },
              },
              likes: true,
            },
          },
          likes: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.comment.count({
        where: {
          postId,
          parentId: null,
        },
      }),
    ]);

    return {
      data: comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getReplies(commentId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException(`Comentário com ID ${commentId} não encontrado`);
    }

    return this.prisma.comment.findMany({
      where: {
        parentId: commentId,
      },
      include: {
        author: {
          include: {
            profile: true,
          },
        },
        likes: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async deleteComment(commentId: string, authorId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException(`Comentário com ID ${commentId} não encontrado`);
    }

    if (comment.authorId !== authorId) {
      throw new BadRequestException('Você não pode deletar um comentário de outro usuário');
    }

    await this.prisma.comment.delete({
      where: { id: commentId },
    });

    // Decrementar contador no post
    await this.prisma.post.update({
      where: { id: comment.postId },
      data: { commentsCount: { decrement: 1 } },
    });

    return { message: 'Comentário deletado com sucesso' };
  }
}
