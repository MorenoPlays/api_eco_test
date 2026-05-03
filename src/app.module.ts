import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PostModule } from './post/post.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { EbooksModule } from './ebooks/ebooks.module';
import { CategoryModule } from './category/category.module';
import { WalletModule } from './wallet/wallet.module';
import { AdsModule } from './ads/ads.module';
import { NotificationModule } from './notification/notification.module';
import { MensageModule } from './mensage/mensage.module';
import { FriendshipModule } from './friendship/friendship.module';
import { FollowModule } from './follow/follow.module';
import { WebSocketModule } from './websocket/websocket.module';
import { StoreModule } from './store/store.module';
import { VerificationModule } from './profileVerification/verification.module';
import { SettingsModule } from './settings/settings.module';
import { StripeModule } from './stripe/stripe.module';

@Module({
  imports: [
    AuthModule,
    PostModule,
    UserModule,
    EbooksModule,
    CategoryModule,
    WalletModule,
    AdsModule,
    NotificationModule,
    WebSocketModule,
    MensageModule,
    FriendshipModule,
    FollowModule,
    StoreModule,
    VerificationModule,
    SettingsModule,
    StripeModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }