import { IsString, IsNotEmpty, MinLength, MaxLength, IsOptional } from 'class-validator';
import { isSet } from 'util/types';

  export default class  {
    @IsNotEmpty()
    @IsString()
    userId : string
}

export class resetPasswordDto {
    @IsNotEmpty()
    @IsString()
    email: string;

    @IsNotEmpty()
    @IsString()
    password: string;
}