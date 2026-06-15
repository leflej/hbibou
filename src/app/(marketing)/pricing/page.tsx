import { CheckCircle2, HelpCircle, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PLANS, PLAN_ORDER } from "@/lib/plans";

export const metadata = {
  title: "Tarifs — RankFive",
  description: "Découvrez les offres RankFive pour suivre vos positions Google et améliorer votre référencement.",
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="info" className="mb-4">
          <Sparkles className="h-3.5 w-3.5" />
          Sans engagement, annulable à tout moment
        </Badge>
        <h1 className="text-4xl font-bold text-slate-900 sm:text-5xl">
          Choisissez l&apos;offre qui correspond à votre ambition
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Toutes les offres incluent le suivi de positions, l&apos;audit SEO
          et le plan d&apos;action « Top 5 ». Évoluez à votre rythme.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-4">
        {PLAN_ORDER.map((planId) => {
          const plan = PLANS[planId];
          return (
            <Card
              key={plan.id}
              className={`flex flex-col p-6 ${plan.highlighted ? "border-indigo-300 ring-2 ring-indigo-500" : ""}`}
            >
              {plan.highlighted && (
                <Badge variant="info" className="mb-3 self-start">Le plus populaire</Badge>
              )}
              <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
              <p className="mt-1 text-sm text-slate-500">{plan.tagline}</p>
              <p className="mt-4">
                <span className="text-3xl font-bold text-slate-900">{plan.priceLabel}</span>
                <span className="text-sm text-slate-500"> {plan.cadence}</span>
              </p>
              <ButtonLink
                href="/register"
                variant={plan.highlighted ? "primary" : "secondary"}
                className="mt-6"
              >
                {plan.cta}
              </ButtonLink>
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

      {/* Comparison table */}
      <div className="mt-20">
        <h2 className="text-center text-2xl font-bold text-slate-900">Comparatif détaillé</h2>
        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="px-5 py-4 font-medium text-slate-500">Fonctionnalité</th>
                {PLAN_ORDER.map((planId) => (
                  <th key={planId} className="px-5 py-4 font-semibold text-slate-900">
                    {PLANS[planId].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Sites suivis" values={PLAN_ORDER.map((p) => String(PLANS[p].maxProjects))} />
              <Row label="Mots-clés suivis" values={PLAN_ORDER.map((p) => String(PLANS[p].maxKeywords))} />
              <Row label="Fréquence de suivi" values={PLAN_ORDER.map((p) => PLANS[p].rankCheckFrequency)} />
              <Row label="Audit SEO" values={["1 / mois", "Illimité", "Illimité", "Illimité"]} />
              <Row label="Analyse concurrents" values={["—", "—", "Oui", "Oui (avancée)"]} />
              <Row label="Rapports exportables" values={["—", "—", "Oui", "Marque blanche"]} />
              <Row label="Support" values={["Communauté", "E-mail", "Prioritaire", "Dédié"]} />
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ */}
      <div className="mx-auto mt-20 max-w-2xl">
        <h2 className="text-center text-2xl font-bold text-slate-900">Questions sur les tarifs</h2>
        <div className="mt-8 space-y-4">
          {[
            {
              q: "Puis-je changer d'offre à tout moment ?",
              a: "Oui, vous pouvez passer à une offre supérieure ou inférieure depuis votre espace de facturation. Le changement est appliqué immédiatement.",
            },
            {
              q: "Que se passe-t-il si je dépasse le nombre de mots-clés inclus ?",
              a: "Vous serez invité à passer à l'offre supérieure pour continuer à ajouter des mots-clés. Vos données existantes restent intactes.",
            },
            {
              q: "Y a-t-il un engagement de durée ?",
              a: "Non, tous les abonnements sont sans engagement et peuvent être annulés à tout moment.",
            },
          ].map((item) => (
            <Card key={item.q} className="p-5">
              <div className="flex items-start gap-3">
                <HelpCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{item.q}</h3>
                  <p className="mt-1 text-sm text-slate-600">{item.a}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({ label, values }: { label: string; values: string[] }) {
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="px-5 py-3 font-medium text-slate-700">{label}</td>
      {values.map((v, i) => (
        <td key={i} className="px-5 py-3 text-slate-600">{v}</td>
      ))}
    </tr>
  );
}
