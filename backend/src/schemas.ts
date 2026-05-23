export const PRICE_INR = 149;
export const PAYMENT_AMOUNT_PAISE = PRICE_INR * 100;
export const PAYMENT_CURRENCY = "INR";

export type LockedPayloadContent = {
  resultId: string;
  optimizedResume: string;
  createdAt: number;
  expiresAt: number;
};

export type RazorpayOrderResponse = {
  id: string;
  amount: number;
  currency: string;
  status?: string;
  notes?: Record<string, string>;
};

export type PaymentVerificationInput = {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  lockedPayload: string;
};

export type PaymentUnlockResult = {
  unlocked: true;
  resultId: string;
  optimizedResume: string;
  downloadToken: string;
};
