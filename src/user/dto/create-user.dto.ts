import { IsEmail, IsString, MinLength, IsEnum, IsOptional, IsPhoneNumber } from 'class-validator';

enum UserType {
  USER = 'USER',
  TEACHER = 'TEACHER',
  COMPANY = 'COMPANY',
  ADMIN = 'ADMIN',
}

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsEnum(UserType)
  userType?: UserType;

  @IsOptional()
  @IsPhoneNumber()
  phone?: string;

  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @IsString()
  username?: string;
}

export class verifyUser {
  @IsString()
  userId: string
}

export class fazerPedidos {
  @IsString()
  userId: string

  @IsOptional()
  @IsString()
  description?: string
}
