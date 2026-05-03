export class User {
  id: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  userType: string;
  status: string;
  isEmailVerified: boolean;
  googleId?: string;
  createdAt: Date;
  updatedAt: Date;
  lastSeenAt?: Date;
}
