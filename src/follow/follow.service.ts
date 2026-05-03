import { Injectable } from '@nestjs/common';
import { CreateFollowDto } from './dto/create-follow.dto';
import { UpdateFollowDto } from './dto/update-follow.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FollowService {
  constructor(private readonly prisma: PrismaService) {}

  // criar um novo follow e incluir os dados do seguidor e do seguido
  async create(createFollowDto: CreateFollowDto, userId: string) {
    await this.prisma.follow.create({
  data: {
    following: {
      connect: { id: createFollowDto.targetId },
    },
    follower: {
      connect: { id: userId },
    },
  },
});

await this.prisma.profile.update({
  where: { userId: createFollowDto.targetId },
  data: {
    followersCount: { increment: 1 },
  },
});

await this.prisma.profile.update({
  where: { userId: userId },
  data: {
    followingCount: { increment: 1 },
  },
});
  }

  findAll(folowerId: string) {
    return this.prisma.follow.findMany({
      where: {
        followerId: folowerId,
      },
        include: {
        follower: {
          select: { id: true, email: true, profile: true },
        },
        following: {
          select: { id: true, email: true, profile: true },
        },
      },
    });
  }

  findOne(followId: string) {
    return this.prisma.follow.findMany({
      where: {
        followerId: followId,
      },
        include: {
        follower: {
          select: { id: true, email: true, profile: true },
        },
        following: {
          select: { id: true, email: true, profile: true },
        },
      },
    });
  }

  update(id: string, updateFollowDto: UpdateFollowDto) {
    return this.prisma.follow.update({
      where: {
        id,
      },
      data: {
        followingId: updateFollowDto.targetId,
      },
       include: {
        follower: {
          select: { id: true, email: true, profile: true },
        },
        following: {
          select: { id: true, email: true, profile: true },
        },
      },
    });
  }

  async remove(id: string) {
  const follow = await this.prisma.follow.findUnique({
    where: { id },
    select: {
      followerId: true,
      followingId: true,
    },
  });

  if (!follow) {
    throw new Error('Follow não encontrado');
  }

  return this.prisma.$transaction([
    this.prisma.follow.delete({
      where: { id },
    }),

    this.prisma.profile.update({
      where: { userId: follow.followingId },
      data: {
        followersCount: { decrement: 1 },
      },
    }),

    this.prisma.profile.update({
      where: { userId: follow.followerId },
      data: {
        followingCount: { decrement: 1 },
      },
    }),
  ]);
}
}
