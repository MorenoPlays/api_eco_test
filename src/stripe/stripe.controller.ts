import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
  RawBody,
  Headers,
} from '@nestjs/common';
import { StripeService } from './stripe.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserType } from '@prisma/client';

@Controller('payments')
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  /**
   * Cria sessão de pagamento para recarga de wallet
   */
  @Post('wallet/recharge')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createWalletRecharge(
    @Request() req: any,
    @Body() body: { amount: number; currency?: string },
  ) {
    const { amount, currency = 'brl' } = body;

    if (!amount || amount <= 0) {
      throw new Error('Valor deve ser maior que zero');
    }

    return await this.stripeService.createWalletPaymentSession(
      req.user.id,
      amount,
      currency,
    );
  }

  /**
   * Cria sessão de pagamento para compra de eBook
   */
  @Post('ebooks/:ebookId/purchase')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async purchaseEbook(
    @Request() req: any,
    @Param('ebookId') ebookId: string,
  ) {
    const ebook = await this.stripeService['prisma'].ebook.findUnique({
      where: { id: ebookId },
    });

    if (!ebook) {
      throw new Error('Ebook não encontrado');
    }

    const amount = Number(ebook.price.toString());

    return await this.stripeService.createEbookPaymentSession(
      req.user.id,
      ebookId,
      amount,
    );
  }

  /**
   * Get Stripe session details
   */
  @Get('session/:sessionId')
  @UseGuards(AuthGuard)
  async getSession(@Param('sessionId') sessionId: string) {
    return await this.stripeService.getSession(sessionId);
  }

  /**
   * Webhook do Stripe para eventos de pagamento
   *
   * Este endpoint é chamado pelo Stripe quando ocorrem eventos:
   * - checkout.session.completed (pagamento bem sucedido)
   * - checkout.session.async_payment_failed (pagamento falhou)
   */
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @RawBody() payload: Buffer,
    @Headers('stripe-signature') signature: string,
  ) {
    return await this.stripeService.handleWebhook(payload, signature);
  }

  /**
   * Reembolsa uma compra
   */
  @Patch('purchases/:purchaseId/refund')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  async refundPurchase(
    @Param('purchaseId') purchaseId: string,
    @Body() body: { reason?: string },
  ) {
    return await this.stripeService.refundPurchase(purchaseId, body.reason);
  }

  /**
   * Lista transações do Stripe (admin only)
   */
  @Get('admin/transactions')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  async listTransactions(
    @Query('limit') limit?: number,
    @Query('startingAfter') startingAfter?: string,
    @Query('endingBefore') endingBefore?: string,
  ) {
    return {
      data: await this.stripeService.listTransactions({
        limit,
        startingAfter,
        endingBefore,
      }),
    };
  }
}