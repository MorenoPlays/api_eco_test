import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service'; // 👈
import { User, UserType, NotificationType } from '@prisma/client';           // 👈

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private prismaService: PrismaService,
    private notificationService: NotificationService, // 👈
  ) {}

  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt();
    return bcrypt.hash(password, salt);
  }

  async validatePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async verifiyUser(email: string, password: string): Promise<User | null> {
    const user = await this.prismaService.user.findUnique({ where: { email } });

    if (!user || !user.passwordHash) return null;

    const isPasswordValid = await this.validatePassword(password, user.passwordHash);
    if (!isPasswordValid) return null;

    return user;
  }

  async verifyEmail(userId: string) {
    return this.prismaService.user.update({
      where: { id: userId },
      data: { isEmailVerified: true },
    });
  }

  async requestOtp(email: string) {
    const user = await this.prismaService.user.findUnique({ where: { email } });

    if (!user) return { message: 'Usuário não encontrado', emailResponse: null };

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await this.prismaService.otp.create({
      data: { userId: user.id, code, expiresAt },
    });

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': process.env.BREVO_API_KEY || '',
      },
      body: JSON.stringify({
        sender: { name: 'Eco', email: 'morenoplays666@gmail.com' },
        to: [{ email }],
        subject: 'Código de Verificação',
        htmlContent: `<p>Seu código é: <strong>${code}</strong></p>`,
      }),
    });

    return {
      message: 'Código OTP enviado para o email',
      emailResponse: response.ok ? 'Email enviado com sucesso' : 'Falha ao enviar email',
    };
  }

  async verifyOtp(email: string, code: string) {
    const user = await this.prismaService.user.findUnique({ where: { email } });

    if (!user) throw new Error('Usuário não encontrado');

    const otpRecord = await this.prismaService.otp.findFirst({
      where: { userId: user.id, code, expiresAt: { gt: new Date() } },
    });

    if (!otpRecord) return false;

    await this.prismaService.otp.delete({ where: { id: otpRecord.id } });

    return true;
  }

  async resetPassword(email: string, newPassword: string) {
    const user = await this.prismaService.user.findUnique({ where: { email } });

    if (!user) throw new Error('Usuário não encontrado');

    const hashedPassword = await this.hashPassword(newPassword);

    return this.prismaService.user.update({
      where: { email },
      data: { passwordHash: hashedPassword },
    });
  }

  generateToken(payload: { id: string; email: string; userType: string }) {
    // Tokens mais seguros para produção:
    // - access_token: vida curta (15 minutos)
    // - refresh_token: mais longo (7 dias)
    return {
      access_token: this.jwtService.sign(payload, { expiresIn: '15m' }),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
    };
  }

  async registerUser(
    email: string,
    password: string,
    displayName: string,
    username: string,
    userType: UserType,
  ): Promise<User> {
    const hashedPassword = await this.hashPassword(password);

    const user = await this.prismaService.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        userType,
        profile: {
          create: { displayName, username },
        },
      },
      include: { profile: true },
    });

    // 👇 Notificação de boas-vindas
    await this.notificationService.create({
      userId: user.id,
      title: 'Bem-vindo à ECO! 🎉',
      message: `Olá, ${displayName}! Estamos felizes em ter você aqui. Explore os e-books e comece sua jornada.`,
      type: NotificationType.SYSTEM,
    });

    return user;
  }

  validateToken(token: string) {
    try {
      const decoded = this.jwtService.verify(token);
      const { exp, iat, nbf, ...cleanPayload } = decoded;
      return cleanPayload;
    } catch (error) {
      return null;
    }
  }
}