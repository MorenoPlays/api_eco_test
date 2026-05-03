import { Module } from '@nestjs/common';
import { MessagingModule } from './messaging/messaging.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [MessagingModule, NotificationsModule],
  exports: [MessagingModule, NotificationsModule],
})
export class WebSocketModule {}
