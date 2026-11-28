import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { theme, to, from, email } = body;

    const apiKey = process.env.PAYMENTS_LK_SECRET_KEY;
    const origin = req.headers.get("origin") || "https://netcad.company";
    const ref = `NC_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // If Payments.lk Secret Key is configured, make real API call
    if (apiKey) {
      try {
        const response = await fetch("https://api.payments.lk/v1/checkouts", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "Idempotency-Key": ref,
          },
          body: JSON.stringify({
            amountCents: 150000, // LKR 1,500.00 (~$5 USD)
            currency: "LKR",
            description: `NETCAD Premium 3D Holiday Card - ${theme}`,
            customer: {
              email: email || "customer@netcad.company",
              name: from || "Holiday Sender",
            },
            metadata: {
              theme,
              to,
              from,
              ref,
            },
            returnUrl: `${origin}/christmas?paid=1&theme=${theme}&ref=${ref}`,
            cancelUrl: `${origin}/christmas?status=cancelled`,
          }),
        });

        const data = await response.json();

        if (response.ok && (data.checkoutUrl || data.url)) {
          return NextResponse.json({
            success: true,
            checkoutUrl: data.checkoutUrl || data.url,
            orderId: data.id || ref,
            mode: "live",
          });
        }
      } catch (apiErr) {
        console.error("Payments.lk live API error:", apiErr);
      }
    }

    // Sandbox / Test fallback if API key is not configured or in development
    return NextResponse.json({
      success: true,
      sandbox: true,
      checkoutUrl: `${origin}/christmas?paid=1&theme=${theme}&ref=SANDBOX_${ref}`,
      orderId: `SANDBOX_${ref}`,
      mode: "sandbox",
      message: "Payments.lk sandbox checkout initiated. Add PAYMENTS_LK_SECRET_KEY to .env.local for production processing.",
    });
  } catch (error: any) {
    console.error("Payments.lk checkout route error:", error);
    return NextResponse.json(
      { error: "Failed to initiate payment checkout" },
      { status: 500 }
    );
  }
}
