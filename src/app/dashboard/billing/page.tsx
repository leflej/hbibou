import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStripeConfigured } from "@/lib/stripe";
import { BillingManager } from "./billing-manager";

export const metadata = {
  title: "Facturation — RankFive",
};

export default async function BillingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Facturation</h1>
        <p className="mt-1 text-sm text-slate-500">
          Gérez votre abonnement et changez d&apos;offre à tout moment.
        </p>
      </div>

      <BillingManager
        currentPlan={user.plan}
        subscriptionStatus={user.subscriptionStatus}
        currentPeriodEnd={user.stripeCurrentPeriodEnd?.toISOString() ?? null}
        hasStripeCustomer={Boolean(user.stripeCustomerId)}
        stripeConfigured={isStripeConfigured()}
      />
    </div>
  );
}
