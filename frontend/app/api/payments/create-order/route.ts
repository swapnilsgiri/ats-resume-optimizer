import { createRazorpayOrder } from "@ats/backend";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { resultId?: string };

    if (!body.resultId) {
      return NextResponse.json({ error: "resultId is required." }, { status: 400 });
    }

    const order = await createRazorpayOrder({ resultId: body.resultId });
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID;

    if (!keyId) {
      return NextResponse.json({ error: "Razorpay public key is not configured." }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create payment order." },
      { status: 500 }
    );
  }
}
