import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/db";
import { getPlanForPriceId, getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe non configuré." }, { status: 400 });
  }

  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Signature manquante." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Signature invalide." }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId ?? session.client_reference_id ?? undefined;
      if (userId && session.subscription && session.customer) {
        const subscription = await stripe.subscriptions.retrieve(
          typeof session.subscription === "string" ? session.subscription : session.subscription.id
        );
        await syncSubscriptionToUser(userId, subscription, session.customer as string);
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const user = await prisma.user.findUnique({
        where: { stripeSubscriptionId: subscription.id },
      });
      if (user) {
        await syncSubscriptionToUser(user.id, subscription, subscription.customer as string, event.type === "customer.subscription.deleted");
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}

async function syncSubscriptionToUser(
  userId: string,
  subscription: Stripe.Subscription,
  customerId: string,
  canceled = false
) {
  const item = subscription.items.data[0];
  const priceId = item?.price.id;
  const plan = canceled ? "FREE" : priceId ? getPlanForPriceId(priceId) : null;
  const currentPeriodEnd = item?.current_period_end
    ? new Date(item.current_period_end * 1000)
    : null;

  await prisma.user.update({
    where: { id: userId },
    data: {
      stripeCustomerId: customerId,
      stripeSubscriptionId: canceled ? null : subscription.id,
      stripePriceId: priceId ?? null,
      stripeCurrentPeriodEnd: currentPeriodEnd,
      subscriptionStatus: canceled ? "canceled" : subscription.status,
      ...(plan ? { plan } : {}),
    },
  });
}
