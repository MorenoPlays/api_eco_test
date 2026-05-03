import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';

@Injectable()
export class StripeService {
  private stripe: any;

  constructor(
    private prisma: PrismaService,
    private walletService: WalletService,
  ) {
    this.stripe = new (Stripe as any)(process.env.STRIPE_SECRET_KEY || '', {
      apiVersion: '2024-09-30.acacia' as any,
    });
  }

  /**
   * Cria uma sessão de pagamento para recarga de wallet
   */
  async createWalletPaymentSession(
    userId: string,
    amount: number,
    currency: string = 'brl',
    metadata: Record<string, any> = {},
  ) {
    if (amount <= 0) {
      throw new BadRequestException('Valor deve ser maior que zero');
    }

    const amountInCents = Math.round(amount * 100);

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: `Recarga de Wallet - DRIX`,
              description: `Recarga de saldo na conta`,
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/wallet?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/wallet?payment=cancelled`,
      metadata: {
        userId,
        type: 'wallet_recharge',
        ...metadata,
      },
    });

    const purchase = await this.prisma.purchase.create({
      data: {
        buyerId: userId,
        amount,
        platformFee: await this.calculatePlatformFee(amount),
        authorEarning: amount,
        paymentMethod: 'CREDIT_CARD',
        paymentStatus: 'PENDING',
        gatewayId: session.id,
        gatewayResponse: session as any,
      },
    });

    return {
      sessionId: session.id,
      url: session.url,
      purchaseId: purchase.id,
    };
  }

  /**
   * Cria uma sessão de pagamento para compra de eBook
   */
  async createEbookPaymentSession(
    userId: string,
    ebookId: string,
    amount: number,
  ) {
    const ebook = await this.prisma.ebook.findUnique({
      where: { id: ebookId },
      include: { author: true },
    });

    if (!ebook) {
      throw new NotFoundException('Ebook não encontrado');
    }

    const amountInCents = Math.round(amount * 100);
    const platformFee = await this.calculatePlatformFee(amount);
    const authorEarning = amount - platformFee;

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: ebook.title,
              description: ebook.description?.substring(0, 100),
              images: ebook.coverUrl ? [ebook.coverUrl] : undefined,
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment' as any,
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/ebooks/${ebook.id}?purchase=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/ebooks/${ebook.id}`,
      metadata: {
        userId,
        ebookId,
        authorId: ebook.authorId,
        type: 'ebook_purchase',
      },
    });

    const purchase = await this.prisma.purchase.create({
      data: {
        buyerId: userId,
        ebookId,
        amount,
        platformFee,
        authorEarning,
        paymentMethod: 'CREDIT_CARD',
        paymentStatus: 'PENDING',
        gatewayId: session.id,
        gatewayResponse: session as any,
      },
    });

    return {
      sessionId: session.id,
      url: session.url,
      purchaseId: purchase.id,
    };
  }

  /**
   * Obtém detalhes de uma sessão
   */
  async getSession(sessionId: string) {
    return await this.stripe.checkout.sessions.retrieve(sessionId);
  }

  /**
   * Processa o webhook do Stripe
   */
  async handleWebhook(payload: Buffer, signature: string) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    let event: any;

    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret!);
    } catch (err: any) {
      throw new BadRequestException(`Webhook error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      await this.processSuccessfulPayment(session);
    }

    if (event.type === 'checkout.session.async_payment_failed') {
      const session = event.data.object;
      await this.processFailedPayment(session);
    }

    return { received: true };
  }

  /**
   * Processa pagamento bem sucedido
   */
  private async processSuccessfulPayment(session: any) {
    const metadata = session.metadata;
    const paymentIntent = session.payment_intent;

    const purchase = await this.prisma.purchase.findFirst({
      where: { gatewayId: session.id },
    });

    if (!purchase) {
      console.error('Purchase not found for session:', session.id);
      return;
    }

    await this.prisma.purchase.update({
      where: { id: purchase.id },
      data: {
        paymentStatus: 'PAID',
        paidAt: new Date(),
        gatewayResponse: {
          ...(purchase.gatewayResponse as any),
          paymentIntentId: paymentIntent,
        },
      },
    });

    const type = metadata?.type;

    if (type === 'wallet_recharge') {
      const amountNum = Number(purchase.amount.toString());
      await this.walletService.addBalance(
        metadata.userId,
        amountNum,
        `Recarga via Stripe (ID: ${session.id})`,
      );
    }

    if (type === 'ebook_purchase') {
      await this.prisma.purchase.update({
        where: { id: purchase.id },
        data: {
          paymentStatus: 'PAID',
          paidAt: new Date(),
        },
      });

      await this.prisma.ebook.update({
        where: { id: metadata.ebookId },
        data: {
          purchasesCount: { increment: 1 },
        },
      });

      const authorEarningNum = Number(purchase.authorEarning.toString());
      await this.walletService.addBalance(
        metadata.authorId,
        authorEarningNum,
        `Venda de eBook (ID: ${purchase.id})`,
      );
    }
  }

  /**
   * Processa pagamento falho
   */
  private async processFailedPayment(session: any) {
    const purchase = await this.prisma.purchase.findFirst({
      where: { gatewayId: session.id },
    });

    if (purchase) {
      await this.prisma.purchase.update({
        where: { id: purchase.id },
        data: {
          paymentStatus: 'FAILED',
        },
      });
    }
  }

  /**
   * Calcula taxa da plataforma (10%)
   */
  private async calculatePlatformFee(amount: number): Promise<number> {
    const fee = Number((amount * 0.1).toFixed(2));
    return fee;
  }

  /**
   * Reembolsa uma compra
   */
  async refundPurchase(purchaseId: string, reason?: string) {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id: purchaseId },
    });

    if (!purchase) {
      throw new NotFoundException('Compra não encontrada');
    }

    if (purchase.paymentStatus !== 'PAID') {
      throw new BadRequestException('Apenas compras pagas podem ser reembolsadas');
    }

    if (!purchase.gatewayId) {
      throw new BadRequestException('Compra não possui ID do gateway');
    }

    const refund = await this.stripe.refunds.create({
      payment_intent: purchase.gatewayId,
      reason: reason ? (reason as any) : 'requested_by_customer',
    } as any);

    await this.prisma.purchase.update({
      where: { id: purchaseId },
      data: {
        paymentStatus: 'REFUNDED',
        refundedAt: new Date(),
        gatewayResponse: {
          ...(purchase.gatewayResponse as any),
          refundId: refund.id,
        },
      },
    });

    return refund;
  }

  /**
   * Lista transações do Stripe
   */
  async listTransactions(options: {
    limit?: number;
    startingAfter?: string;
    endingBefore?: string;
  }) {
    return await this.stripe.balanceTransactions.list({
      limit: options.limit || 10,
      starting_after: options.startingAfter,
      ending_before: options.endingBefore,
    } as any);
  }
}