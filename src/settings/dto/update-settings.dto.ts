import { IsBoolean, IsDecimal, IsNumber, IsOptional } from 'class-validator';

export class UpdateSettingsDto {
    @IsOptional()
    @IsNumber()
    platformFee?: number;

    @IsOptional()
    @IsNumber()
    withdrawalMinAmount?: number;

    @IsOptional()
    @IsBoolean()
    allowNewRegistrations?: boolean;

    @IsOptional()
    @IsBoolean()
    maintenanceMode?: boolean;

    @IsOptional()
    @IsBoolean()
    requireEbookApproval?: boolean;

    @IsOptional()
    @IsBoolean()
    requireAdApproval?: boolean;

    @IsOptional()
    @IsBoolean()
    requireKycForWithdrawal?: boolean;

    @IsOptional()
    @IsBoolean()
    autoApproveVerifiedUsers?: boolean;
}
