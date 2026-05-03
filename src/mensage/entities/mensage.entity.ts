export class Mensage {
  id: string;
  senderId: string;
  recipientId: string;
  content: string;
  status: 'SENT' | 'DELIVERED' | 'READ';
  createdAt: Date;
  updatedAt: Date;
}
