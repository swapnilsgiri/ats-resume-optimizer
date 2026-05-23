import { verifyPaymentAndUnlock } from "@ats/backend";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      lockedPayload?: string;
    };

    if (!body.razorpayOrderId || !body.razorpayPaymentId || !body.razorpaySignature || !body.lockedPayload) {
      return NextResponse.json({ error: "Payment verification fields are required." }, { status: 400 });
    }

    const unlock = await verifyPaymentAndUnlock({
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId,
      razorpaySignature: body.razorpaySignature,
      lockedPayload: body.lockedPayload
    });

    return NextResponse.json(unlock);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Payment verification failed." },
      { status: 400 }
    );
  }
}
