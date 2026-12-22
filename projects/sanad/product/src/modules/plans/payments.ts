export type PaymentProviderProduct = {
  planId: string;
  priceMicros: number;
  currency: string;
};

export type PaymentCheckoutInput = {
  userId: string;
  planId: string;
  successUrl: string;
  cancelUrl: string;
};

export type PaymentCheckout = {
  id: string;
  url: string;
};

export type PaymentWebhookEvent = {
  type: string;
  userId?: string;
  planId?: string;
  providerSubscriptionId?: string;
};

export type PaymentWebhookResult =
  | { ok: true; handled: boolean; userId?: string; planId?: string }
  | { ok: false; reason: string };

export interface PaymentProvider {
  createCheckout(input: PaymentCheckoutInput): Promise<PaymentCheckout>;
  handleWebhook(payload: unknown, signature?: string | null): Promise<PaymentWebhookResult>;
  cancel(providerSubscriptionId: string): Promise<void>;
}

/** No payment provider is implemented in this version. */
export const paymentProvider: PaymentProvider | null = null;
