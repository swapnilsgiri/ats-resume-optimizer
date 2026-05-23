import { describe, expect, it } from "vitest";
import { encryptResultPayload } from "../backend/src/crypto.service";
import { createRazorpaySignature, verifyPaymentAndUnlock } from "../backend/src/payments.service";
import { PAYMENT_AMOUNT_PAISE, PAYMENT_CURRENCY } from "../backend/src/schemas";

const appSecret = "test-app-secret-with-enough-length";
const keySecret = "test-razorpay-secret";
const keyId = "rzp_test_key";

describe("payment service", () => {
  it("unlocks the optimized resume after successful payment verification", async () => {
    const resultId = "analysis-123";
    const orderId = "order_123";
    const paymentId = "pay_123";
    const optimizedResume = "Summary\nOptimized resume\n\nExperience\n- Improved outcomes.";
    const lockedPayload = encryptResultPayload({ resultId, optimizedResume }, appSecret);
    const razorpaySignature = createRazorpaySignature(orderId, paymentId, keySecret);

    const result = await verifyPaymentAndUnlock(
      {
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature,
        lockedPayload
      },
      {
        appSecret,
        keyId,
        keySecret,
        fetchOrder: async () => ({
          id: orderId,
          amount: PAYMENT_AMOUNT_PAISE,
          currency: PAYMENT_CURRENCY,
          notes: { resultId }
        })
      }
    );

    expect(result.unlocked).toBe(true);
    expect(result.optimizedResume).toBe(optimizedResume);
    expect(result.downloadToken).toBeTruthy();
  });

  it("rejects failed payment verification and does not expose the rewrite", async () => {
    const lockedPayload = encryptResultPayload(
      {
        resultId: "analysis-456",
        optimizedResume: "Hidden resume"
      },
      appSecret
    );

    await expect(
      verifyPaymentAndUnlock(
        {
          razorpayOrderId: "order_bad",
          razorpayPaymentId: "pay_bad",
          razorpaySignature: "invalid",
          lockedPayload
        },
        {
          appSecret,
          keyId,
          keySecret,
          fetchOrder: async () => {
            throw new Error("Should not fetch order for invalid signatures.");
          }
        }
      )
    ).rejects.toThrow("Payment signature verification failed");
  });
});
