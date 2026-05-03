import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostStatus } from '@prisma/client';

@Injectable()
export class PostService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createPostDto: CreatePostDto, authorId: string) {
    const { medias, ...postData } = createPostDto;

    const post = await this.prisma.post.create({
      data: {
        ...postData,
        content: postData.content ?? '',
        authorId,
        status: createPostDto.status || PostStatus.PUBLISHED,
      },
      include: {
        author: { include: { profile: true } },
        medias: true,
      },
    });

    if (medias && medias.length > 0) {
      const mediaData = medias.map((media, index) => ({
        postId: post.id,
        ...media,
        order: index,
      }));

      await this.prisma.postMedia.createMany({ data: mediaData });
      return this.findOne(post.id);
    }

    return post;
  }

  async findAll(page: number = 1, limit: number = 20, userId?: string) {
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: { status: PostStatus.PUBLISHED },
        include: {
          author: { include: { profile: true } },
          medias: { orderBy: { order: 'asc' } },
          likes: userId
            ? { where: { userId }, select: { userId: true } }
            : false,
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.post.count({ where: { status: PostStatus.PUBLISHED } }),
    ]);

    return {
      data: posts.map(({ likes, ...post }) => ({
        ...post,
        isLiked: Array.isArray(likes) && likes.length > 0,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: { include: { profile: true } },
        medias: { orderBy: { order: 'asc' } },
        likes: true,
        comments: {
          include: { author: { include: { profile: true } } },
        },
        _count: { select: { likes: true, comments: true } },
      },
    });

    if (!post) {
      throw new NotFoundException(`Post com ID ${id} não encontrado`);
    }

    return post;
  }

  async update(id: string, updatePostDto: UpdatePostDto, authorId: string) {
    const post = await this.prisma.post.findUnique({ where: { id } });

    if (!post) throw new NotFoundException(`Post com ID ${id} não encontrado`);
    if (post.authorId !== authorId)
      throw new BadRequestException(
        'Você não pode editar um post de outro usuário',
      );

    const { medias, ...postData } = updatePostDto;

    return this.prisma.post.update({
      where: { id },
      data: postData,
      include: {
        author: { include: { profile: true } },
        medias: true,
      },
    });
  }

  async remove(id: string, authorId: string) {
    const post = await this.prisma.post.findUnique({ where: { id } });

    if (!post) throw new NotFoundException(`Post com ID ${id} não encontrado`);
    if (post.authorId !== authorId)
      throw new BadRequestException(
        'Você não pode deletar um post de outro usuário',
      );

    await this.prisma.post.delete({ where: { id } });
    return { message: 'Post deletado com sucesso' };
  }

  async getFeed(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const userFollows = await this.prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });

    const followingIds = userFollows.map((f) => f.followingId);
    followingIds.push(userId);

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: { authorId: { in: followingIds }, status: PostStatus.PUBLISHED },
        include: {
          author: { include: { profile: true } },
          medias: { orderBy: { order: 'asc' } },
          likes: { where: { userId }, select: { userId: true } },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.post.count({
        where: { authorId: { in: followingIds }, status: PostStatus.PUBLISHED },
      }),
    ]);

    return {
      data: posts.map(({ likes, ...post }) => ({
        ...post,
        isLiked: likes.length > 0,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async getPostsById(id: string, page: number = 1, limit: number = 20) {
    const posts = await this.prisma.post.findMany({
      where: { authorId: id },
      include: {
        author: { include: { profile: true } },
        medias: { orderBy: { order: 'asc' } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    return {
      data: posts,
      pagination: {
        page,
        limit,
        total: posts.length,
        pages: Math.ceil(posts.length / limit),
      },
    };
  }

  async getPostsByFollowers(
    userId: string,
    page: number = 1,
    limit: number = 20,
  ) {
    const skip = (page - 1) * limit;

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
    followings.forEach((f) => authorIds.add(f.followingId));
    friendships.forEach((friendship) => {
      if (friendship.requesterId !== userId)
        authorIds.add(friendship.requesterId);
      if (friendship.targetId !== userId) authorIds.add(friendship.targetId);
    });

    const authorIdsArray = Array.from(authorIds);

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: {
          authorId: { in: authorIdsArray },
          status: PostStatus.PUBLISHED,
        },
        include: {
          author: { include: { profile: true } },
          medias: { orderBy: { order: 'asc' } },
          // ✅ Filtra só o like do usuário logado
          likes: { where: { userId }, select: { userId: true } },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.post.count({
        where: {
          authorId: { in: authorIdsArray },
          status: PostStatus.PUBLISHED,
        },
      }),
    ]);

    return {
      // ✅ Mapeia isLiked e remove o array de likes da resposta
      data: posts.map(({ likes, ...post }) => ({
        ...post,
        isLiked: likes.length > 0,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async getMyPosts(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: { authorId: userId },
        include: {
          author: { include: { profile: true } },
          medias: { orderBy: { order: 'asc' } },
          likes: { where: { userId }, select: { userId: true } },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.post.count({ where: { authorId: userId } }),
    ]);

    return {
      data: posts.map(({ likes, ...post }) => ({
        ...post,
        isLiked: likes.length > 0,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async explore(page: number = 1, limit: number = 20, userId?: string) {
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: {
          status: PostStatus.PUBLISHED,
          medias: { some: {} },
        },
        include: {
          author: { include: { profile: true } },
          medias: { orderBy: { order: 'asc' } },
          likes: userId
            ? { where: { userId }, select: { userId: true } }
            : false,
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: [{ likesCount: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      this.prisma.post.count({
        where: {
          status: PostStatus.PUBLISHED,
          medias: { some: {} },
        },
      }),
    ]);

    return {
      data: posts.map(({ likes, ...post }) => ({
        ...post,
        isLiked: Array.isArray(likes) && likes.length > 0,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async savePost(postId: string, userId: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });

    if (!post)
      throw new NotFoundException(`Post com ID ${postId} não encontrado`);

    const existing = await this.prisma.savedPost.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await this.prisma.savedPost.delete({
        where: { id: existing.id },
      });
      return { message: 'Post removido dos salvos', saved: false };
    }

    await this.prisma.savedPost.create({
      data: { userId, postId },
    });

    return { message: 'Post salvo com sucesso', saved: true };
  }

  async getSavedPosts(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [savedPosts, total] = await Promise.all([
      this.prisma.savedPost.findMany({
        where: { userId },
        include: {
          post: {
            include: {
              author: { include: { profile: true } },
              medias: { orderBy: { order: 'asc' } },
              likes: { where: { userId }, select: { userId: true } },
              _count: { select: { likes: true, comments: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.savedPost.count({ where: { userId } }),
    ]);

    return {
      data: savedPosts.map(({ post, ...rest }) => ({
        ...rest,
        ...post,
        isLiked: post.likes.length > 0,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async isPostSaved(postId: string, userId: string) {
    const saved = await this.prisma.savedPost.findUnique({
      where: { userId_postId: { userId, postId } },
    });
    return { saved: !!saved };
  }
}
