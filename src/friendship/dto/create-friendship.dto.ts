import { IsUUID, IsNotEmpty } from 'class-validator';

export class CreateFriendshipDto {
  @IsUUID()
  @IsNotEmpty()
  targetId: string;
}
