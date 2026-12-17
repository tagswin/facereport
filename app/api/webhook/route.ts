import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { unlockReport } from "@/lib/sales";
import { priceCents } from "@/lib/public";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

// Source de vérité du paiement. À déclarer dans Stripe : <site>/api/webhook,
// événement checkout.session.completed.
export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) return NextResponse.json({ error: "config" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), sig, secret);
  } catch {
    return NextResponse.json({ error: "signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const s = event.data.object as Stripe.Checkout.Session;
    const id = s.metadata?.reportId;
    if (id && s.payment_status === "paid") await unlockReport(id, s.amount_total ?? priceCents());
  }
  return NextResponse.json({ received: true });
}
