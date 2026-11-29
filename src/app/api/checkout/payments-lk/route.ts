import { NextResponse } from "next/server";
import { PaymentsLk } from "@payments-lk/node";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { theme, to, from, customApiKey } = body;

    const apiKey = customApiKey || process.env.PAYMENTS_LK_SECRET_KEY;
    const origin = req.headers.get("origin") || "https://netcad.company";
    const orderRef = `NC_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    // If Payments.lk Secret Key (sk_test_... or sk_live_...) is available
    if (apiKey && (apiKey.startsWith("sk_test_") || apiKey.startsWith("sk_live_"))) {
      try {
        const lk = new PaymentsLk(apiKey);
        const checkout = await lk.checkouts.create(
          {
            amountCents: 150_000, // LKR 1,500.00 (~$5.00 USD)
            description: `NETCAD 3D VIP Card (${theme.replace("p_", "")}) for ${to || "Friend"}`,
            reference: orderRef,
            successUrl: `${origin}/christmas?paid=1&theme=${theme}&ref=${orderRef}`,
            cancelUrl: `${origin}/christmas?status=cancelled`,
          },
          { idempotencyKey: orderRef }
        );

        if (checkout && checkout.url) {
          return NextResponse.json({
            success: true,
            checkoutUrl: checkout.url,
            orderId: checkout.id,
            mode: apiKey.startsWith("sk_live_") ? "live" : "test",
          });
        } else {
          return NextResponse.json({
            success: false,
            error: "Failed to generate checkout URL from Payments.lk.",
          }, { status: 400 });
        }
      } catch (apiErr: any) {
        console.error("Payments.lk official SDK error:", apiErr);
        return NextResponse.json({
          success: false,
          error: apiErr.message || "Payments.lk rejected the request. Please verify your secret key.",
        }, { status: 400 });
      }
    }

    // If no key is set yet, return prompt indicating secret key is required
    return NextResponse.json({
      success: false,
      needsKey: true,
      message: "Please enter your Payments.lk Secret Key (sk_test_... or sk_live_...) from app.payments.lk/admin/developers.",
    });
  } catch (error: any) {
    console.error("Payments.lk checkout route error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to initiate payment checkout" },
      { status: 500 }
    );
  }
}
