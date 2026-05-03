import { IsEnum, IsOptional } from 'class-validator';

export class UpdateFriendshipDto {
  @IsEnum(['PENDING', 'ACCEPTED', 'BLOCKED'])
  @IsOptional()
  status?: 'PENDING' | 'ACCEPTED' | 'BLOCKED';
}

export class AcceptFriendshipDto {
  @IsEnum(['ACCEPTED'])
  status: 'ACCEPTED' = 'ACCEPTED';
}

export class RejectFriendshipDto {
  @IsEnum(['PENDING'])
  status: 'PENDING' = 'PENDING';
}

export class BlockFriendshipDto {
  @IsEnum(['BLOCKED'])
  status: 'BLOCKED' = 'BLOCKED';
}
