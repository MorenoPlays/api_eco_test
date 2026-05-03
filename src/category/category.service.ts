import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PaginationDto, PaginatedResponse } from '../user/dto/pagination.dto';

@Injectable()
export class CategoryService {
  constructor(private prisma: PrismaService) {}

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  async create(createCategoryDto: CreateCategoryDto) {
    // Verificar se categoria já existe
    const existingCategory = await this.prisma.category.findFirst({
      where: {
        name: {
          equals: createCategoryDto.name,
          mode: 'insensitive',
        },
      },
    });

    if (existingCategory) {
      throw new BadRequestException('Categoria com este nome já existe');
    }

    const slug = this.generateSlug(createCategoryDto.name);
    const { icon, ...rest } = createCategoryDto;

    return this.prisma.category.create({
      data: {
        ...rest,
        slug,
        iconUrl: icon,
      },
    });
  }

  async findAll(pagination: PaginationDto): Promise<PaginatedResponse<any>> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const [categories, total] = await Promise.all([
      this.prisma.category.findMany({
        skip,
        take: limit,
        where: {
          parentId: null, // Apenas categorias principais
        },
        include: {
          children: true,
          _count: {
            select: { ebooks: true },
          },
        },
        orderBy: {
          name: 'asc',
        },
      }),
      this.prisma.category.count({
        where: {
          parentId: null,
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: categories.map((cat: any) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        iconUrl: cat.iconUrl,
        ebooksCount: cat._count.ebooks,
        subcategories: cat.children,
      })),
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        children: true,
        ebooks: {
          include: {
            ebook: {
              select: {
                id: true,
                title: true,
                price: true,
                ratingAverage: true,
              },
            },
          },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Categoria não encontrada');
    }

    return {
      ...category,
      ebooks: category.ebooks.map((ec: any) => ec.ebook),
    };
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Categoria não encontrada');
    }

    // Se estamos atualizando o nome, verificar se ele já existe
    if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
      const existingCategory = await this.prisma.category.findFirst({
        where: {
          name: {
            equals: updateCategoryDto.name,
            mode: 'insensitive',
          },
        },
      });

      if (existingCategory) {
        throw new BadRequestException('Categoria com este nome já existe');
      }
    }

    const data: any = { ...updateCategoryDto };

    if (updateCategoryDto.name) {
      data.slug = this.generateSlug(updateCategoryDto.name);
    }

    if (updateCategoryDto.icon) {
      data.iconUrl = updateCategoryDto.icon;
      delete data.icon;
    }

    return this.prisma.category.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Categoria não encontrada');
    }

    await this.prisma.category.delete({
      where: { id },
    });

    return { message: 'Categoria deletada com sucesso' };
  }

  async getCategoriesByEbook(ebookId: string) {
    const ebookCategories = await this.prisma.ebookCategory.findMany({
      where: { ebookId },
      include: {
        category: true,
      },
    });

    return ebookCategories.map((ec) => ec.category);
  }
}
