import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Request } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto, fazerPedidos, verifyUser } from './dto/create-user.dto';
import { UpdateUserAndProfileDto } from './dto/update-user.dto';
import { GetUsersDto } from './dto/get-users.dto';
import { PaginationDto } from './dto/pagination.dto';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserType } from '@prisma/client';


@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) { }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  findAll(@Query() query: GetUsersDto) {
    return this.userService.findAll(query);
  }

  @Post("verify")
  verify(@Body() dados: verifyUser) {
    return this.userService.verify(dados.userId);
  }

  @Get("verify")
  getVerify(@Body() dados: verifyUser) {
    return this.userService.getVerify(dados.userId);
  }

  @Post("pedidos")
  fazerPedido(@Body() dados: fazerPedidos) {
    return this.userService.fazerpedido(dados);
  }

  @Get("pedidos")
  buscarPedidos() {
    return this.userService.pegarPedidos();
  }

  @Get("pedidos/:id")
  buscarPedidosId(@Param('id') id: string) {
    return this.userService.pegarPedidosId(id);
  }


  @Get("me")
  @UseGuards(AuthGuard)
  findMe(@Request() req: any) {
    const userId = req.user.id;
    return this.userService.findOne(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch('me')
  @UseGuards(AuthGuard)
  updateMe(@Request() req: any, @Body() updateDto: UpdateUserAndProfileDto) {
    const userId = req.user.id;
    return this.userService.update(userId, updateDto);
  }

  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  update(@Param('id') id: string, @Body() updateDto: UpdateUserAndProfileDto) {
    return this.userService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
