import { NextResponse } from "next/server";
import DodoPayments from "dodopayments";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      theme,
      to,
      from,
      email,
      customApiKey,
      customProductId,
      environment,
    } = body;

    const apiKey = (customApiKey || process.env.DODO_PAYMENTS_API_KEY || "").trim();
    const productId = (customProductId || process.env.DODO_PAYMENTS_PRODUCT_ID || "").trim();
    const origin = req.headers.get("origin") || "https://netcad.company";
    const orderRef = `DODO_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    if (!apiKey || !productId) {
      return NextResponse.json({
        success: false,
        needsConfig: true,
        message:
          "Please enter your Dodo Payments API Key and Product ID (or set DODO_PAYMENTS_API_KEY and DODO_PAYMENTS_PRODUCT_ID in Vercel).",
      });
    }

    const envMode: "test_mode" | "live_mode" =
      environment === "test_mode" || environment === "live_mode"
        ? environment
        : process.env.DODO_PAYMENTS_ENV === "test_mode"
        ? "test_mode"
        : "live_mode";

    const client = new DodoPayments({
      bearerToken: apiKey,
      environment: envMode,
    });

    const session = await client.checkoutSessions.create({
      product_cart: [
        {
          product_id: productId,
          quantity: 1,
        },
      ],
      return_url: `${origin}/christmas?paid=1&theme=${encodeURIComponent(theme || "p_aurora")}&ref=${orderRef}`,
      customer: {
        email: email || "customer@netcad.company",
        name: from || "Holiday Sender",
      },
      metadata: {
        theme: String(theme || ""),
        to: String(to || ""),
        from: String(from || ""),
        ref: orderRef,
      },
    });

    if (session && session.checkout_url) {
      return NextResponse.json({
        success: true,
        checkoutUrl: session.checkout_url,
        sessionId: session.session_id,
        mode: envMode,
      });
    }

    return NextResponse.json(
      { success: false, error: "Dodo Payments did not return a checkout URL." },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Dodo Payments checkout error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Failed to initiate Dodo Payments checkout.",
      },
      { status: 400 }
    );
  }
}
