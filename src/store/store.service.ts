import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStoryImageDto } from './dto/create-store.dto';

@Injectable()
export class StoreService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateStoryImageDto) {
    const now = new Date();

    const existingStory = await this.prisma.story.findFirst({
      where: {
        authorId: userId,
        expiresAt: { gt: now },
      },
      include: {
        images: true,
      },
    });

    if (existingStory) {
      return this.prisma.story.update({
        where: { id: existingStory.id },
        data: {
          images: {
            create: {
              imageUrl: dto.imageUrl ?? null,
              order: existingStory.images.length,
              styles: dto.styles,
            },
          },
        },
        include: {
          images: { orderBy: { order: 'asc' } },
          author: { include: { profile: true } },
        },
      });
    }

    return this.prisma.story.create({
      data: {
        authorId: userId,
        expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        images: {
          create: {
            imageUrl: dto.imageUrl ?? null,
            order: 0,
            styles: dto.styles,
          },
        },
      },
      include: {
        images: { orderBy: { order: 'asc' } },
        author: { include: { profile: true } },
      },
    });
  }

  async getFeed(userId: string) {
    const [followings, friendships] = await Promise.all([
      this.prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      }),
      this.prisma.friendship.findMany({
        where: {
          status: 'ACCEPTED',
          OR: [{ requesterId: userId }, { targetId: userId }],
        },
        select: { requesterId: true, targetId: true },
      }),
    ]);

    const authorIds = new Set<string>([userId]);
    followings.forEach(f => authorIds.add(f.followingId));
    friendships.forEach(f => {
      if (f.requesterId !== userId) authorIds.add(f.requesterId);
      if (f.targetId !== userId) authorIds.add(f.targetId);
    });

    return this.prisma.story.findMany({
      where: {
        authorId: { in: Array.from(authorIds) },
        expiresAt: { gt: new Date() },
      },
      include: {
        images: { orderBy: { order: 'asc' } },
        author: { include: { profile: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async remove(storyId: string, userId: string) {
    return this.prisma.story.deleteMany({
      where: { id: storyId, authorId: userId },
    });
  }
}