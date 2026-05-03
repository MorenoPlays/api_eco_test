import { Module } from '@nestjs/common';
import { MensageService } from './mensage.service';
import { MensageController } from './mensage.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [MensageController],
  providers: [MensageService],
  exports: [MensageService],
})
export class MensageModule {}
