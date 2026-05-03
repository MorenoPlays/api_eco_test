import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService implements OnModuleInit {
    constructor(private prisma: PrismaService) { }

    async onModuleInit() {
        // Ensure at least one settings record exists
        const settings = await this.prisma.systemSettings.findFirst();
        if (!settings) {
            await this.prisma.systemSettings.create({
                data: {
                    platformFee: 10.0,
                    withdrawalMinAmount: 50.0,
                    allowNewRegistrations: true,
                    maintenanceMode: false,
                    requireEbookApproval: true,
                    requireAdApproval: true,
                    requireKycForWithdrawal: true,
                    autoApproveVerifiedUsers: false,
                },
            });
        }
    }

    async getSettings() {
        return this.prisma.systemSettings.findFirst();
    }

    async updateSettings(dto: UpdateSettingsDto) {
        const settings = await this.prisma.systemSettings.findFirst();
        if (!settings) {
            return this.prisma.systemSettings.create({
                data: {
                    platformFee: dto.platformFee ?? 10.0,
                    withdrawalMinAmount: dto.withdrawalMinAmount ?? 50.0,
                    allowNewRegistrations: dto.allowNewRegistrations ?? true,
                    maintenanceMode: dto.maintenanceMode ?? false,
                    requireEbookApproval: dto.requireEbookApproval ?? true,
                    requireAdApproval: dto.requireAdApproval ?? true,
                    requireKycForWithdrawal: dto.requireKycForWithdrawal ?? true,
                    autoApproveVerifiedUsers: dto.autoApproveVerifiedUsers ?? false,
                },
            });
        }
        return this.prisma.systemSettings.update({
            where: { id: settings.id },
            data: dto,
        });
    }
}
