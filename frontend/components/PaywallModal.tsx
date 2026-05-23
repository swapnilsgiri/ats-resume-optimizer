"use client";

import { useState } from "react";
import { createPaymentOrder, verifyPayment } from "../lib/api";
import { openRazorpayCheckout } from "../lib/razorpay";

export default function PaywallModal({
  isOpen,
  resultId,
  lockedPayload,
  onClose,
  onUnlocked
}: {
  isOpen: boolean;
  resultId: string;
  lockedPayload: string;
  onClose: () => void;
  onUnlocked: (optimizedResume: string, downloadToken: string) => void;
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) {
    return null;
  }

  async function handlePayment() {
    setIsProcessing(true);
    setError("");

    try {
      const order = await createPaymentOrder(resultId);
      const checkoutResponse = await openRazorpayCheckout({
        keyId: order.keyId,
        amount: order.amount,
        currency: order.currency,
        orderId: order.orderId
      });
      const verified = await verifyPayment({
        razorpayOrderId: checkoutResponse.razorpay_order_id,
        razorpayPaymentId: checkoutResponse.razorpay_payment_id,
        razorpaySignature: checkoutResponse.razorpay_signature,
        lockedPayload
      });

      onUnlocked(verified.optimizedResume, verified.downloadToken);
      onClose();
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : "Payment failed. Your resume remains locked.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/45 px-5">
      <div className="w-full max-w-md rounded-lg border border-line bg-white p-6 shadow-panel">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink">Unlock full resume</h2>
            <p className="mt-2 text-sm leading-6 text-ink/65">
              Pay Rs. 149 to reveal the complete AI rewrite and enable PDF download.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-md border border-line px-3 text-sm font-semibold text-ink/60 hover:text-ink"
            aria-label="Close paywall"
          >
            X
          </button>
        </div>

        {error ? (
          <div className="mt-4 rounded-md border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-ember">
            {error}
          </div>
        ) : null}

        <div className="mt-6 grid gap-3">
          <button
            type="button"
            onClick={handlePayment}
            disabled={isProcessing}
            className="inline-flex h-11 items-center justify-center rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:bg-ink/35"
          >
            {isProcessing ? "Processing..." : "Pay and unlock"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-md border border-line text-sm font-semibold text-ink/70 hover:text-ink"
          >
            Keep preview only
          </button>
        </div>
      </div>
    </div>
  );
}
