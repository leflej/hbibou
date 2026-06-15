"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Info, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PLANS, PLAN_ORDER, type PlanId } from "@/lib/plans";
import { formatDate } from "@/lib/utils";

export function BillingManager({
  currentPlan,
  subscriptionStatus,
  currentPeriodEnd,
  hasStripeCustomer,
  stripeConfigured,
}: {
  currentPlan: PlanId;
  subscriptionStatus: string | null;
  currentPeriodEnd: string | null;
  hasStripeCustomer: boolean;
  stripeConfigured: boolean;
}) {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSelectPlan(plan: PlanId) {
    setError(null);
    setMessage(null);
    setLoadingPlan(plan);

    try {
      const res = await fetch("/api/billing/select-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Une erreur est survenue.");
        setLoadingPlan(null);
        return;
      }
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
      setMessage(
        data.demo
          ? `Offre mise à jour vers « ${PLANS[plan].name} » (mode démo, sans paiement réel).`
          : `Offre mise à jour vers « ${PLANS[plan].name} ».`
      );
      router.refresh();
    } catch {
      setError("Impossible de se connecter au serveur.");
    } finally {
      setLoadingPlan(null);
    }
  }

  async function handlePortal() {
    setPortalLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Une erreur est survenue.");
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("Impossible de se connecter au serveur.");
    } finally {
      setPortalLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {!stripeConfigured && (
        <Card className="flex items-start gap-3 border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-800">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>
            Stripe n&apos;est pas encore configuré sur cet environnement. Le
            changement d&apos;offre fonctionne en <strong>mode démo</strong> (sans
            paiement réel) afin de tester toutes les fonctionnalités.
          </p>
        </Card>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-inset ring-emerald-200">
          {message}
        </div>
      )}

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Offre actuelle</p>
            <p className="text-xl font-bold text-slate-900">{PLANS[currentPlan].name}</p>
            {subscriptionStatus && (
              <Badge variant={subscriptionStatus === "active" ? "success" : "warning"} className="mt-2">
                {subscriptionStatus}
              </Badge>
            )}
            {currentPeriodEnd && (
              <p className="mt-2 text-xs text-slate-500">
                Renouvellement le {formatDate(currentPeriodEnd)}
              </p>
            )}
          </div>
          {stripeConfigured && hasStripeCustomer && (
            <Button variant="secondary" onClick={handlePortal} disabled={portalLoading}>
              {portalLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Gérer mon abonnement
            </Button>
          )}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-4">
        {PLAN_ORDER.map((planId) => {
          const plan = PLANS[planId];
          const isCurrent = planId === currentPlan;
          return (
            <Card
              key={plan.id}
              className={`flex flex-col p-6 ${plan.highlighted ? "border-indigo-300 ring-2 ring-indigo-500" : ""} ${isCurrent ? "border-emerald-300 ring-2 ring-emerald-500" : ""}`}
            >
              {isCurrent && <Badge variant="success" className="mb-3 self-start">Offre actuelle</Badge>}
              {!isCurrent && plan.highlighted && (
                <Badge variant="info" className="mb-3 self-start">Le plus populaire</Badge>
              )}
              <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
              <p className="mt-1 text-sm text-slate-500">{plan.tagline}</p>
              <p className="mt-4">
                <span className="text-3xl font-bold text-slate-900">{plan.priceLabel}</span>
                <span className="text-sm text-slate-500"> {plan.cadence}</span>
              </p>
              <Button
                variant={isCurrent ? "secondary" : plan.highlighted ? "primary" : "outline"}
                className="mt-6"
                disabled={isCurrent || loadingPlan !== null}
                onClick={() => handleSelectPlan(planId)}
              >
                {loadingPlan === planId && <Loader2 className="h-4 w-4 animate-spin" />}
                {isCurrent ? "Offre actuelle" : plan.cta}
              </Button>
              <ul className="mt-6 space-y-2 text-sm text-slate-600">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
