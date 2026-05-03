export class Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  referenceId?: string;
  referenceType?: string;
  content: string;
  isRead: boolean;
  createdAt: Date;
}
