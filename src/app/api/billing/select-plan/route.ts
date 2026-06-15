import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPriceIdForPlan, getStripe, isStripeConfigured } from "@/lib/stripe";

const schema = z.object({
  plan: z.enum(["FREE", "STARTER", "PRO", "AGENCY"]),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Offre invalide." }, { status: 400 });
  }

  const { plan } = parsed.data;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (plan === user.plan) {
    return NextResponse.json({ success: true });
  }

  const stripe = getStripe();

  // Mode démo : sans clé Stripe configurée, on change directement l'offre.
  if (!stripe || !isStripeConfigured()) {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        plan,
        subscriptionStatus: plan === "FREE" ? null : "active",
      },
    });
    return NextResponse.json({ success: true, demo: true });
  }

  if (plan === "FREE") {
    if (!user.stripeCustomerId) {
      await prisma.user.update({
        where: { id: user.id },
        data: { plan: "FREE", subscriptionStatus: null },
      });
      return NextResponse.json({ success: true });
    }
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${appUrl}/dashboard/billing`,
    });
    return NextResponse.json({ url: portalSession.url });
  }

  const priceId = getPriceIdForPlan(plan);
  if (!priceId) {
    return NextResponse.json(
      { error: "Cette offre n'est pas encore configurée. Contactez le support." },
      { status: 500 }
    );
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: user.stripeCustomerId ?? undefined,
    customer_email: user.stripeCustomerId ? undefined : user.email,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard/billing?success=true`,
    cancel_url: `${appUrl}/dashboard/billing`,
    client_reference_id: user.id,
    metadata: { userId: user.id },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
