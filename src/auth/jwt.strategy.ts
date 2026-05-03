import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';

export interface JwtPayload {
  id: string;
  email: string;
  userType: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    const extractTokenFromCookie = (request: Request): string | null => {
      const cookieHeader = request?.headers?.cookie;
      if (!cookieHeader) return null;

      const cookies = cookieHeader.split(';');
      for (const cookie of cookies) {
        const [name, ...rawValue] = cookie.trim().split('=');
        if (name === 'access_token') {
          return decodeURIComponent(rawValue.join('='));
        }
      }

      return null;
    };

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => extractTokenFromCookie(request),
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    });
  }

  async validate(payload: JwtPayload) {
    return { id: payload.id, email: payload.email, userType: payload.userType };
  }
}
