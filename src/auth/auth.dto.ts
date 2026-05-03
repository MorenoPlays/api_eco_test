import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsNotEmpty,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { Transform } from 'class-transformer';

export enum UserType {
  USER = 'USER',
  TEACHER = 'TEACHER',
  COMPANY = 'COMPANY',
}

export class LoginDto {
  @IsEmail({}, { message: 'Email deve ser válido' })
  @IsNotEmpty({ message: 'Email é obrigatório' })
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsString({ message: 'Senha deve ser uma string' })
  @IsNotEmpty({ message: 'Senha é obrigatória' })
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  @MaxLength(50, { message: 'Senha não pode ter mais de 50 caracteres' })
  password: string;
}

export class RegisterDto {
  @IsEmail({}, { message: 'Email deve ser válido' })
  @IsNotEmpty({ message: 'Email é obrigatório' })
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsString({ message: 'Senha deve ser uma string' })
  @IsNotEmpty({ message: 'Senha é obrigatória' })
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  @MaxLength(50, { message: 'Senha não pode ter mais de 50 caracteres' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Senha deve conter maiúscula, minúscula, número e caractere especial (@$!%*?&)',
  })
  password: string;

  @IsString({ message: 'Nome deve ser uma string' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @MinLength(3, { message: 'Nome deve ter no mínimo 3 caracteres' })
  @MaxLength(100, { message: 'Nome não pode ter mais de 100 caracteres' })
  @Transform(({ value }) => value?.trim())
  displayName: string;

  @IsString({ message: 'Username deve ser uma string' })
  @IsNotEmpty({ message: 'Username é obrigatório' })
  @MinLength(3, { message: 'Username deve ter no mínimo 3 caracteres' })
  @MaxLength(30, { message: 'Username não pode ter mais de 30 caracteres' })
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: 'Username pode conter apenas letras, números, - e _',
  })
  @Transform(({ value }) => value?.toLowerCase().trim())
  username: string;

  @IsEnum(UserType, { message: 'Tipo de usuário inválido. Use: USER, TEACHER ou COMPANY' })
  @IsNotEmpty({ message: 'Tipo de usuário é obrigatório' })
  userType: UserType;
}

export class RefreshTokenDto {
  @IsOptional()
  @IsString({ message: 'Refresh token deve ser uma string' })
  @IsNotEmpty({ message: 'Refresh token é obrigatório' })
  refresh_token?: string;
}

export class TokenResponseDto {
  @IsString()
  access_token: string;

  @IsString()
  refresh_token: string;

  @IsString()
  @IsOptional()
  token_type?: string = 'Bearer';
}

export class AuthResponseDto {
  @IsString()
  id: string;

  @IsEmail()
  email: string;

  @IsString()
  displayName: string;

  @IsString()
  username: string;

  @IsEnum(UserType)
  userType: UserType;

  @IsString()
  @IsOptional()
  avatarUrl?: string;

  @IsString()
  @IsOptional()
  token?: string;

  @IsString()
  @IsOptional()
  refresh_token?: string;
}