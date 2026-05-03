import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAdDto } from './dto/create-ad.dto';
import { UpdateAdDto } from './dto/update-ad.dto';

@Injectable()
export class AdsService {
  constructor(private prisma: PrismaService) { }

  private validateExpiresAt(expiresAt?: string | Date | null) {
    if (!expiresAt) return;

    const parsed = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException('Data de expiração inválida');
    }

    if (parsed.getTime() <= Date.now()) {
      throw new BadRequestException('A data de expiração deve ser futura');
    }
  }

  async create(createAdDto: CreateAdDto) {
    const defaultExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const expiresAt = createAdDto.expiresAt ? new Date(createAdDto.expiresAt) : defaultExpiresAt;

    this.validateExpiresAt(expiresAt);

    return await this.prisma.ad.create({
      data: {
        ...createAdDto,
        expiresAt,
        status: 'PENDING',
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
    });
  }

  async findAll() {
    return await this.prisma.ad.findMany({
      where: {
        status: 'ACTIVE',
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Listar todos os anúncios (independente do status) para o painel admin
  async findAllForAdmin() {
    return await this.prisma.ad.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Novo método para o admin ver anúncios pendentes
  async findAllPending() {
    return await this.prisma.ad.findMany({
      where: {
        status: 'PENDING',
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  // Novo método para aprovar/rejeitar
  async updateStatus(id: string, status: 'ACTIVE' | 'REJECTED') {
    await this.findOne(id);

    return await this.prisma.ad.update({
      where: { id },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const ad = await this.prisma.ad.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
    });

    if (!ad) {
      throw new NotFoundException(`Ad with id ${id} not found`);
    }

    return ad;
  }

  async update(id: string, updateAdDto: UpdateAdDto) {
    // Check if ad exists
    await this.findOne(id);

    if (updateAdDto.expiresAt) {
      this.validateExpiresAt(updateAdDto.expiresAt);
    }

    return await this.prisma.ad.update({
      where: { id },
      data: updateAdDto,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
    });
  }

  async remove(id: string) {
    // Check if ad exists
    await this.findOne(id);

    return await this.prisma.ad.delete({
      where: { id },
    });
  }
}
