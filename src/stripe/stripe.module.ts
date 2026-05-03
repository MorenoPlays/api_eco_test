import { Module, forwardRef } from '@nestjs/common';
import { StripeController } from './stripe.controller';
import { StripeService } from './stripe.service';
import { WalletModule } from '../wallet/wallet.module';
import { PrismaModule } from '../prisma/prisma.module';
import { EbooksModule } from '../ebooks/ebooks.module';

@Module({
  imports: [
    forwardRef(() => WalletModule),
    PrismaModule,
    forwardRef(() => EbooksModule),
  ],
  controllers: [StripeController],
  providers: [StripeService],
  exports: [StripeService],
})
export class StripeModule {}