import { NextResponse } from "next/server";
import DodoPayments from "dodopayments";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const apiKey = process.env.DODO_PAYMENTS_API_KEY;
    const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY;

    if (apiKey && webhookKey) {
      try {
        const client = new DodoPayments({
          bearerToken: apiKey,
          webhookKey,
        });

        const webhookHeaders = {
          "webhook-id": req.headers.get("webhook-id") || "",
          "webhook-signature": req.headers.get("webhook-signature") || "",
          "webhook-timestamp": req.headers.get("webhook-timestamp") || "",
        };

        const event = client.webhooks.unwrap(rawBody, { headers: webhookHeaders });
        if (event.type === "payment.succeeded") {
          console.log("Dodo Payments payment succeeded:", event.data);
        }
      } catch (err: any) {
        console.error("Dodo webhook verification failed:", err.message);
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
