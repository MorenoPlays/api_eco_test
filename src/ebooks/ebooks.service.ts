import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { UserType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEbookDto } from './dto/create-ebook.dto';
import { UpdateEbookDto } from './dto/update-ebook.dto';
import { PaginationDto, PaginatedResponse } from '../user/dto/pagination.dto';

@Injectable()
export class EbooksService {
  constructor(private prisma: PrismaService) {}

  // Gerar slug a partir do título
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  async create(authorId: string, createEbookDto: CreateEbookDto) {
    const { categoryIds, ...ebookData } = createEbookDto;

    // Gerar slug único
    let slug = this.generateSlug(createEbookDto.title);
    let counter = 1;

    while (await this.prisma.ebook.findUnique({ where: { slug } })) {
      slug = `${this.generateSlug(createEbookDto.title)}-${counter}`;
      counter++;
    }

    // Validar categorias se fornecidas
    if (categoryIds && categoryIds.length > 0) {
      const existingCategories = await this.prisma.category.findMany({
        where: { id: { in: categoryIds } },
      });

      if (existingCategories.length !== categoryIds.length) {
        throw new BadRequestException('Uma ou mais categorias não existem');
      }
    }

    // Criar ebook com categorias
    const ebook = await this.prisma.ebook.create({
      data: {
        ...ebookData,
        slug,
        authorId,
        price: parseFloat(ebookData.price.toString()),
        discountPrice: ebookData.discountPrice
          ? parseFloat(ebookData.discountPrice.toString())
          : null,
        ...(categoryIds && categoryIds.length > 0 && {
          categories: {
            createMany: {
              data: categoryIds.map((categoryId) => ({ categoryId })),
            },
          },
        }),
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                displayName: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    return this.formatEbook(ebook);
  }

  async findAll(
    pagination: PaginationDto,
    filters?: { status?: string; categoryId?: string; search?: string }
  ): Promise<PaginatedResponse<any>> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const where: any = {};

    // Filtrar por status (apenas PUBLISHED por padrão)
    if (filters?.status) {
      where.status = filters.status;
    } else {
      where.status = 'PUBLISHED';
    }

    // Filtrar por categoria
    if (filters?.categoryId) {
      where.categories = {
        some: {
          categoryId: filters.categoryId,
        },
      };
    }

    // Busca por título ou descrição
    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [ebooks, total] = await Promise.all([
      this.prisma.ebook.findMany({
        where,
        skip,
        take: limit,
        include: {
          author: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  displayName: true,
                  username: true,
                  avatarUrl: true,
                },
              },
            },
          },
          categories: {
            include: {
              category: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.ebook.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: ebooks.map((ebook) => this.formatEbook(ebook)),
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findOne(id: string) {
    const ebook = await this.prisma.ebook.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                displayName: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
        ratings: {
          select: {
            id: true,
            rating: true,
            review: true,
            createdAt: true,
          },
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!ebook) {
      throw new NotFoundException('Ebook não encontrado');
    }

    return this.formatEbook(ebook);
  }

  async findBySlug(slug: string) {
    const ebook = await this.prisma.ebook.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                displayName: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
        ratings: {
          select: {
            id: true,
            rating: true,
            review: true,
            createdAt: true,
          },
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!ebook) {
      throw new NotFoundException('Ebook não encontrado');
    }

    return this.formatEbook(ebook);
  }

  async update(id: string, authorId: string, updateEbookDto: UpdateEbookDto) {
    const ebook = await this.prisma.ebook.findUnique({
      where: { id },
      include: { categories: true },
    });

    if (!ebook) {
      throw new NotFoundException('Ebook não encontrado');
    }

    // Verificar se é o autor
    if (ebook.authorId !== authorId) {
      throw new ForbiddenException('Você não tem permissão para atualizar este ebook');
    }

    const { categoryIds, ...updateData } = updateEbookDto;

    // Remover categorias antigas e adicionar novas se fornecidas
    if (categoryIds) {
      await this.prisma.ebookCategory.deleteMany({
        where: { ebookId: id },
      });

      if (categoryIds.length > 0) {
        // Validar categorias
        const existingCategories = await this.prisma.category.findMany({
          where: { id: { in: categoryIds } },
        });

        if (existingCategories.length !== categoryIds.length) {
          throw new BadRequestException('Uma ou mais categorias não existem');
        }

        await this.prisma.ebookCategory.createMany({
          data: categoryIds.map((categoryId) => ({
            ebookId: id,
            categoryId,
          })),
        });
      }
    }

    const updatedEbook = await this.prisma.ebook.update({
      where: { id },
      data: {
        ...updateData,
        ...(updateData.price && { price: parseFloat(updateData.price.toString()) }),
        ...(updateData.discountPrice && {
          discountPrice: parseFloat(updateData.discountPrice.toString()),
        }),
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                displayName: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    return this.formatEbook(updatedEbook);
  }

  async publish(id: string, userId: string, userType: UserType | string) {
    const ebook = await this.prisma.ebook.findUnique({
      where: { id },
    });

    if (!ebook) {
      throw new NotFoundException('Ebook não encontrado');
    }

    const isAuthor = ebook.authorId === userId;
    const isAdmin = userType === UserType.ADMIN || userType === 'ADMIN';

    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException('Você não tem permissão para publicar este ebook');
    }

    const published = await this.prisma.ebook.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                displayName: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    return this.formatEbook(published);
  }

  async remove(id: string, authorId: string) {
    const ebook = await this.prisma.ebook.findUnique({
      where: { id },
    });

    if (!ebook) {
      throw new NotFoundException('Ebook não encontrado');
    }

    if (ebook.authorId !== authorId) {
      throw new ForbiddenException('Você não tem permissão para deletar este ebook');
    }

    await this.prisma.ebook.delete({
      where: { id },
    });

    return { message: 'Ebook deletado com sucesso' };
  }

  async addRating(
    ebookId: string,
    userId: string,
    rating: number,
    review?: string
  ) {
    if (rating < 1 || rating > 5) {
      throw new BadRequestException('Rating deve estar entre 1 e 5');
    }

    const ebook = await this.prisma.ebook.findUnique({
      where: { id: ebookId },
    });

    if (!ebook) {
      throw new NotFoundException('Ebook não encontrado');
    }

    // Upsert rating (criar ou atualizar)
    await this.prisma.ebookRating.upsert({
      where: { ebookId_userId: { ebookId, userId } },
      create: {
        ebookId,
        userId,
        rating,
        review,
      },
      update: {
        rating,
        review,
      },
    });

    // Atualizar média de rating
    const ratings = await this.prisma.ebookRating.findMany({
      where: { ebookId },
    });

    const averageRating =
      ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    await this.prisma.ebook.update({
      where: { id: ebookId },
      data: {
        ratingAverage: parseFloat(averageRating.toFixed(2)),
        ratingsCount: ratings.length,
      },
    });

    const ebookWithRatings = await this.prisma.ebook.findUnique({
      where: { id: ebookId },
      include: {
        ratings: {
          where: { userId },
        },
      },
    });

    return ebookWithRatings?.ratings[0] || null;
  }

  async removeRating(ebookId: string, userId: string) {
    const rating = await this.prisma.ebookRating.findUnique({
      where: { ebookId_userId: { ebookId, userId } },
    });

    if (!rating) {
      throw new NotFoundException('Rating não encontrado');
    }

    await this.prisma.ebookRating.delete({
      where: { ebookId_userId: { ebookId, userId } },
    });

    // Atualizar média de rating
    const ratings = await this.prisma.ebookRating.findMany({
      where: { ebookId },
    });

    if (ratings.length > 0) {
      const averageRating =
        ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

      await this.prisma.ebook.update({
        where: { id: ebookId },
        data: {
          ratingAverage: parseFloat(averageRating.toFixed(2)),
          ratingsCount: ratings.length,
        },
      });
    } else {
      await this.prisma.ebook.update({
        where: { id: ebookId },
        data: {
          ratingAverage: 0,
          ratingsCount: 0,
        },
      });
    }

    return { message: 'Rating removido com sucesso' };
  }

  async getRatings(ebookId: string, pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const ebook = await this.prisma.ebook.findUnique({
      where: { id: ebookId },
    });

    if (!ebook) {
      throw new NotFoundException('Ebook não encontrado');
    }

    const [ratings, total] = await Promise.all([
      this.prisma.ebookRating.findMany({
        where: { ebookId },
        skip,
        take: limit,
        include: {
          ebook: {
            select: {
              id: true,
              title: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.ebookRating.count({ where: { ebookId } }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: ratings,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async getMyEbooks(authorId: string, pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const [ebooks, total] = await Promise.all([
      this.prisma.ebook.findMany({
        where: { authorId },
        skip,
        take: limit,
        include: {
          author: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  displayName: true,
                  username: true,
                  avatarUrl: true,
                },
              },
            },
          },
          categories: {
            include: {
              category: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.ebook.count({ where: { authorId } }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: ebooks.map((ebook) => this.formatEbook(ebook)),
      total,
      page,
      limit,
      totalPages,
    };
  }

  private formatEbook(ebook: any) {
    console.log('[formatEbook] ebook:', JSON.stringify(ebook, null, 2)); // Debug log
    const { categories, ...rest } = ebook;
    return {
      ...rest,
      categories: categories?.map((ec: any) => ec.category) || [],
    };
  }
}
