import { IsOptional, IsString, IsEmail, MinLength, IsEnum, IsPhoneNumber, IsUrl, MaxLength, IsDateString } from 'class-validator';

enum UserType {
  USER = 'USER',
  TEACHER = 'TEACHER',
  COMPANY = 'COMPANY',
  ADMIN = 'ADMIN',
}

enum UserStatus {
  ACTIVE,
  SUSPENDED,
  BANNED,
  PENDING_VERIFICATION
}

// Campos de conta que podem ser atualizados
export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;

  @IsOptional()
  @IsEnum(UserType)
  userType?: UserType;

  @IsOptional()
  @IsPhoneNumber()
  phone?: string;
}

// Campos de perfil que podem ser atualizados
export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @IsOptional()
  @IsUrl()
  avatarUrl?: string;

  @IsOptional()
  @IsUrl()
  coverUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  location?: string;

  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  companyName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  occupation?: string;

  @IsOptional()
  expertise?: string[];
}

// DTO combinado: permite atualizar conta + perfil em uma única request
export class UpdateUserAndProfileDto extends UpdateUserDto implements UpdateProfileDto {
  // Campos de Perfil
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @IsOptional()
  @IsUrl()
  avatarUrl?: string;

  @IsOptional()
  @IsUrl()
  coverUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  location?: string;

  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  companyName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  occupation?: string;

  @IsOptional()
  expertise?: string[];

  @IsOptional()
  status?: UserStatus;

}
