import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, fazerPedidos } from './dto/create-user.dto';
import { UpdateUserDto, UpdateUserAndProfileDto } from './dto/update-user.dto';
import { PaginationDto, PaginatedResponse } from './dto/pagination.dto';
import { GetUsersDto } from './dto/get-users.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) { }

  async create(createUserDto: CreateUserDto) {
    const { email, password, displayName, username, ...rest } = createUserDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user with profile
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        ...rest,
        profile: {
          create: {
            displayName: displayName || email.split('@')[0],
            username: username || email.split('@')[0],
          },
        },
      },
      include: {
        profile: true,
      },
    });

    // Remove password from response
    const { passwordHash: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async fazerpedido(dados: fazerPedidos) {
    const pedidos = await this.prisma.pedidos.findMany({
      where: {
        userId: dados.userId
      },
    });
    if (pedidos.length > 0) {
      throw new BadRequestException('já tem um pedido');
    }
    return this.prisma.pedidos.create({
      data: {
        userId: dados.userId,
        description: dados.description,
      }
    });
  }



  async pegarPedidos() {


    return this.prisma.pedidos.findMany({
      include:
      {
        user: {
          include: {
            profile: true
          }
        }
      }
    })
  }

  async pegarPedidosId(idUser: string) {
    return this.prisma.pedidos.findMany({
      where: {
        userId: idUser,
      },
      include:
      {
        user: {
          include: {
            profile: true
          }
        }
      }
    })
  }

  async getVerify(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        profile: true
      }
    });

    if (user?.profile?.isVerified == true) {
      return true;
    }
    else {
      return false;
    }
  }

  async verify(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        profile: true
      }
    });

    await this.prisma.pedidos.updateMany({
      where: {
        userId: userId,
      },
      data: {
        status: "aprovado"
      }
    })

    if (user?.profile?.isVerified == true) {
      return true;
    }
    else {
      return this.prisma.profile.update({
        where: {
          id: user?.profile?.id,
        },
        data: {
          isVerified: true,
        }
      })
    }




  }

  async findAll(query: GetUsersDto): Promise<PaginatedResponse<any>> {
    const { page = 1, limit = 10, search, status, role } = query;
    const skip = (page - 1) * limit;

    // Filtro de pesquisa
    const where: any = {};

    if (search?.trim()) {
      where.OR = [
        {
          profile: {
            displayName: { contains: search.trim(), mode: 'insensitive' as const },
          },
        },
        {
          profile: {
            username: { contains: search.trim(), mode: 'insensitive' as const },
          },
        },
        {
          email: { contains: search.trim(), mode: 'insensitive' as const },
        },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (role) {
      where.userType = role;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          userType: true,
          status: true,
          createdAt: true,
          profile: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
      },
    });
  }

  async update(id: string, updateDto: UpdateUserAndProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    // Campos que pertencem ao User
    const userFields = ['email', 'password', 'phone', 'userType', 'status'];

    // Campos que pertencem ao Profile
    const profileFields = [
      'displayName',
      'username',
      'bio',
      'avatarUrl',
      'coverUrl',
      'location',
      'birthDate',
      'companyName',
      'occupation',
      'expertise',
    ];

    // Separar dados do User e Profile
    const userData: any = {};
    const profileData: any = {};

    Object.entries(updateDto).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (userFields.includes(key)) {
          userData[key] = value;
        } else if (profileFields.includes(key)) {
          profileData[key] = value;
        }
      }
    });

    // Hash password if provided
    if (userData.password) {
      userData.passwordHash = await bcrypt.hash(userData.password, 10);
      delete userData.password;
    }

    // Check if email is already in use (if trying to update it)
    if (userData.email && userData.email !== user.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (existingUser) {
        throw new BadRequestException('Email already in use');
      }
    }

    // Check if username is already in use (if trying to update it)
    if (profileData.username && profileData.username !== user.profile?.username) {
      const existingProfile = await this.prisma.profile.findUnique({
        where: { username: profileData.username },
      });

      if (existingProfile) {
        throw new BadRequestException('Username already in use');
      }
    }

    // Update User and Profile in a transaction
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        ...userData,
        ...(Object.keys(profileData).length > 0 && {
          profile: {
            update: profileData,
          },
        }),
      },
      include: {
        profile: true,
      },
    });

    const { passwordHash, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  async remove(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    await this.prisma.user.delete({
      where: { id },
    });

    return { message: `User ${id} has been deleted` };
  }
}
