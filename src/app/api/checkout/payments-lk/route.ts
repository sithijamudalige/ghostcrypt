import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { theme, to, from, email, customApiKey } = body;

    const apiKey = customApiKey || process.env.PAYMENTS_LK_SECRET_KEY;
    const origin = req.headers.get("origin") || "https://netcad.company";
    const ref = `NC_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // If Payments.lk Secret Key is provided (from env or entered in checkout)
    if (apiKey && apiKey.startsWith("sk_")) {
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
            description: `NETCAD 3D VIP Holiday Card - ${theme}`,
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
        } else {
          return NextResponse.json({
            success: false,
            error: data.message || "Payments.lk returned an error with this API key.",
          }, { status: 400 });
        }
      } catch (apiErr: any) {
        console.error("Payments.lk live API error:", apiErr);
        return NextResponse.json({
          success: false,
          error: apiErr.message || "Failed to connect to Payments.lk API.",
        }, { status: 502 });
      }
    }

    // Default Sandbox / Interactive Checkout Simulation
    return NextResponse.json({
      success: true,
      sandbox: true,
      orderId: `SIM_${ref}`,
      mode: "sandbox",
      message: "Ready for interactive sandbox checkout simulation.",
    });
  } catch (error: any) {
    console.error("Payments.lk checkout route error:", error);
    return NextResponse.json(
      { error: "Failed to initiate payment checkout" },
      { status: 500 }
    );
  }
}
