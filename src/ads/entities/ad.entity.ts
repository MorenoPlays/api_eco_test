import { Ad as AdModel, AdStatus, AdPlacement } from '@prisma/client';

export class Ad implements AdModel {
  id: string;
  userId: string;
  status: AdStatus;
  placement: AdPlacement;
  title: string;
  imageUrl: string | null;
  description: string | null;
  link: string | null;
  viewsCount: number;
  clicksCount: number;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
