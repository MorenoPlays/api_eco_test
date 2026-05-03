import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],          // ✅ remova AuthModule daqui (evita circular)
  controllers: [NotificationController],
  providers: [NotificationService],
  exports: [NotificationService],   // ✅ exportado para o AuthModule usar
})
export class NotificationModule {}