import { IsNumber, Min, IsOptional, IsString } from 'class-validator';

export class WithdrawalRequestDto {
  @IsNumber()
  @Min(50, { message: 'Valor mínimo de saque é AOA 50,00' })
  amount: number;

  @IsOptional()
  @IsString()
  bankAccount?: string;
}
