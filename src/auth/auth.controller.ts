import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  BadRequestException,
  UseGuards,
  Req,
  Res,
  Get,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, RefreshTokenDto, TokenResponseDto } from './auth.dto';
import { AuthGuard } from './auth.guard';
import verifyDto, { resetPasswordDto } from './dtos/verify.dto';
import type { Request, Response, CookieOptions } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  private readonly accessTokenCookieName = 'access_token';
  private readonly refreshTokenCookieName = 'refresh_token';

  private readonly cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
  };

  private setAuthCookies(response: Response, accessToken: string, refreshToken: string) {
    response.cookie(this.accessTokenCookieName, accessToken, {
      ...this.cookieOptions,
      // 15 minutos para o access token (coerente com o JWT)
      maxAge: 15 * 60 * 1000,
    });

    response.cookie(this.refreshTokenCookieName, refreshToken, {
      ...this.cookieOptions,
      // 7 dias para o refresh token
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  private clearAuthCookies(response: Response) {
    response.clearCookie(this.accessTokenCookieName, this.cookieOptions);
    response.clearCookie(this.refreshTokenCookieName, this.cookieOptions);
  }

  private getCookieValue(request: Request, cookieName: string): string | undefined {
    const cookieHeader = request.headers.cookie;
    if (!cookieHeader) return undefined;

    const cookies = cookieHeader.split(';');
    for (const cookie of cookies) {
      const [name, ...rawValue] = cookie.trim().split('=');
      if (name === cookieName) {
        return decodeURIComponent(rawValue.join('='));
      }
    }

    return undefined;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<TokenResponseDto> {
    const user = await this.authService.verifiyUser(loginDto.email, loginDto.password);

   
    if (!user) {
      throw new BadRequestException('Credenciais inválidas');
    }

    if(user.status == "BANNED")
    {
      throw new BadRequestException('Usuario Banido');
    }

    if(!(user.status == "ACTIVE"))
    {
      throw new BadRequestException('Conta suspensa ou desativada');
    }

    const payload = {
      id: user.id,
      email: user.email,
      userType: user.userType,
    };

    const tokens = this.authService.generateToken(payload);
    this.setAuthCookies(response, tokens.access_token, tokens.refresh_token);

    return tokens;
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<TokenResponseDto> {
    // TODO: Verificar se email já existe no banco
    // TODO: Registrar usuário no banco de dados com hash de senha

    const user = await this.authService.registerUser(
      registerDto.email,
      registerDto.password,
      registerDto.displayName,
      registerDto.username,
      registerDto.userType,
    );

    const payload = {
      id: user.id,
      email: user.email,
      userType: user.userType,
    };

    const tokens = this.authService.generateToken(payload);
    this.setAuthCookies(response, tokens.access_token, tokens.refresh_token);

    return tokens;
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() reset: resetPasswordDto) {
    return this.authService.resetPassword(reset.email, reset.password);
  }


  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<TokenResponseDto> {
    const refreshTokenFromCookie = this.getCookieValue(request, this.refreshTokenCookieName);
    const refreshToken = refreshTokenFromCookie ?? refreshTokenDto.refresh_token;

    if (!refreshToken) {
      throw new BadRequestException('Refresh token ausente');
    }

    const payload = this.authService.validateToken(refreshToken);

    if (!payload) {
      throw new BadRequestException('Token inválido ou expirado');
    }

    // remove campos automáticos do JWT
    // monta um novo payload controlado
    const newPayload = {
      id: payload.id,
      email: payload.email,
      userType: payload.userType,
    };

    const tokens = this.authService.generateToken(newPayload);
    this.setAuthCookies(response, tokens.access_token, tokens.refresh_token);

    return tokens;
  }

  @Post('verify-email')
  async verify_email(@Body() email: verifyDto) {
    return this.authService.verifyEmail(email.userId);
  }


  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  async logout(@Res({ passthrough: true }) response: Response) {
    this.clearAuthCookies(response);
  }

  @Post('request-otp')
  @HttpCode(HttpStatus.OK)
  async requestOtp(@Body() email: { email: string }) {
    return this.authService.requestOtp(email.email);
  }

  @Get('ws-token')
  @UseGuards(AuthGuard)
  async getWsToken(@Req() request: any) {
    const accessToken = this.getCookieValue(request, this.accessTokenCookieName);

    return {
      mode: accessToken ? 'token' : 'cookie',
      accessToken: accessToken,
      wsBaseUrl: process.env.WS_BASE_URL || 'http://localhost:3001',
      wsPath: process.env.WS_PATH || '/socket.io',
    };
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyOtp(@Body() body: { email: string; code: string }) {
    return this.authService.verifyOtp(body.email, body.code);
  }

}

