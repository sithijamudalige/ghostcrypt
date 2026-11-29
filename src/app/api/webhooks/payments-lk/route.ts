import { NextResponse } from "next/server";
import { PaymentsLk } from "@payments-lk/node";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("payments-signature") || "";
    const apiKey = process.env.PAYMENTS_LK_SECRET_KEY;
    const webhookSecret = process.env.PAYMENTS_LK_WEBHOOK_SECRET;

    if (apiKey && webhookSecret) {
      try {
        const lk = new PaymentsLk(apiKey);
        const event = lk.webhooks.constructEvent(rawBody, signature, webhookSecret);

        if (event.type === "payment.succeeded") {
          console.log("Payments.lk payment succeeded:", event.data);
        }
      } catch (err: any) {
        console.error("Webhook signature verification failed:", err.message);
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
