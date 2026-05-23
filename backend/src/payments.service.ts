import { createHmac, timingSafeEqual } from "node:crypto";
import { createDownloadToken, decryptResultPayload } from "./crypto.service";
import {
  PAYMENT_AMOUNT_PAISE,
  PAYMENT_CURRENCY,
  type PaymentUnlockResult,
  type PaymentVerificationInput,
  type RazorpayOrderResponse
} from "./schemas";

function getRazorpayCredentials(input?: {
  keyId?: string;
  keySecret?: string;
}): { keyId: string; keySecret: string } {
  const keyId = input?.keyId ?? process.env.RAZORPAY_KEY_ID;
  const keySecret = input?.keySecret ?? process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are required.");
  }

  return { keyId, keySecret };
}

function authHeader(credentials: { keyId: string; keySecret: string }): string {
  return `Basic ${Buffer.from(`${credentials.keyId}:${credentials.keySecret}`).toString("base64")}`;
}

async function parseRazorpayResponse(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function getRazorpayErrorDescription(body: unknown): string | null {
  if (
    body &&
    typeof body === "object" &&
    "error" in body &&
    body.error &&
    typeof body.error === "object" &&
    "description" in body.error &&
    typeof body.error.description === "string"
  ) {
    return body.error.description;
  }

  return null;
}

export async function createRazorpayOrder(input: {
  resultId: string;
  keyId?: string;
  keySecret?: string;
}): Promise<RazorpayOrderResponse> {
  const credentials = getRazorpayCredentials(input);
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: authHeader(credentials),
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      amount: PAYMENT_AMOUNT_PAISE,
      currency: PAYMENT_CURRENCY,
      receipt: input.resultId,
      notes: {
        resultId: input.resultId
      }
    })
  });
  const body = (await parseRazorpayResponse(response)) as
    | RazorpayOrderResponse
    | { error?: { description?: string } }
    | null;

  if (!response.ok || !body || !("id" in body)) {
    throw new Error(getRazorpayErrorDescription(body) ?? "Could not create Razorpay order.");
  }

  return body;
}

export function createRazorpaySignature(orderId: string, paymentId: string, keySecret: string): string {
  return createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");
}

export function verifyRazorpaySignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  const expected = createRazorpaySignature(input.orderId, input.paymentId, input.keySecret);
  const actualBuffer = Buffer.from(input.signature);
  const expectedBuffer = Buffer.from(expected);

  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

export async function fetchRazorpayOrder(
  orderId: string,
  input?: { keyId?: string; keySecret?: string }
): Promise<RazorpayOrderResponse> {
  const credentials = getRazorpayCredentials(input);
  const response = await fetch(`https://api.razorpay.com/v1/orders/${orderId}`, {
    headers: {
      Authorization: authHeader(credentials)
    }
  });
  const body = (await parseRazorpayResponse(response)) as
    | RazorpayOrderResponse
    | { error?: { description?: string } }
    | null;

  if (!response.ok || !body || !("id" in body)) {
    throw new Error(getRazorpayErrorDescription(body) ?? "Could not verify Razorpay order.");
  }

  return body;
}

export async function verifyPaymentAndUnlock(
  input: PaymentVerificationInput,
  options: {
    appSecret?: string;
    keyId?: string;
    keySecret?: string;
    fetchOrder?: (orderId: string) => Promise<RazorpayOrderResponse>;
  } = {}
): Promise<PaymentUnlockResult> {
  const credentials = getRazorpayCredentials(options);
  const isValidSignature = verifyRazorpaySignature({
    orderId: input.razorpayOrderId,
    paymentId: input.razorpayPaymentId,
    signature: input.razorpaySignature,
    keySecret: credentials.keySecret
  });

  if (!isValidSignature) {
    throw new Error("Payment signature verification failed.");
  }

  const payload = decryptResultPayload(input.lockedPayload, options.appSecret);
  const order = await (options.fetchOrder ?? ((orderId) => fetchRazorpayOrder(orderId, credentials)))(
    input.razorpayOrderId
  );

  if (order.notes?.resultId !== payload.resultId) {
    throw new Error("Payment order does not match this resume analysis.");
  }

  if (order.amount !== PAYMENT_AMOUNT_PAISE || order.currency !== PAYMENT_CURRENCY) {
    throw new Error("Payment amount mismatch.");
  }

  return {
    unlocked: true,
    resultId: payload.resultId,
    optimizedResume: payload.optimizedResume,
    downloadToken: createDownloadToken(payload.optimizedResume, options.appSecret)
  };
}
