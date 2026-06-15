import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  FileSearch,
  Gauge,
  LineChart,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PLANS, PLAN_ORDER } from "@/lib/plans";

const features = [
  {
    icon: Search,
    title: "Suivi de positions quotidien",
    description:
      "Suivez chaque jour la position de vos mots-clés stratégiques sur Google et visualisez votre progression vers le Top 5.",
  },
  {
    icon: FileSearch,
    title: "Audit SEO technique instantané",
    description:
      "Analysez n'importe quelle page : balises, structure, vitesse, mobile-first, données structurées… avec un score sur 100.",
  },
  {
    icon: Target,
    title: "Plan d'action « Top 5 »",
    description:
      "Des recommandations claires et priorisées pour combler l'écart entre votre position actuelle et le top du classement.",
  },
  {
    icon: BarChart3,
    title: "Analyse de la concurrence",
    description:
      "Comparez votre visibilité à celle de vos concurrents sur les mêmes mots-clés et identifiez les opportunités.",
  },
  {
    icon: Bell,
    title: "Alertes intelligentes",
    description:
      "Soyez notifié dès qu'un mot-clé entre (ou sort) du Top 5, ou si un problème technique est détecté sur votre site.",
  },
  {
    icon: Users,
    title: "Multi-sites & multi-clients",
    description:
      "Gérez plusieurs sites depuis un seul tableau de bord — idéal pour les agences et les équipes marketing.",
  },
];

const steps = [
  {
    number: "01",
    title: "Ajoutez votre site et vos mots-clés",
    description:
      "Renseignez l'URL de votre site et la liste des requêtes sur lesquelles vous souhaitez vous positionner.",
  },
  {
    number: "02",
    title: "Lancez votre audit SEO",
    description:
      "Notre moteur analyse votre page en quelques secondes et vous donne un score ainsi que les points à corriger en priorité.",
  },
  {
    number: "03",
    title: "Suivez votre ascension vers le Top 5",
    description:
      "Visualisez l'évolution de vos positions jour après jour et appliquez les recommandations pour grimper dans les résultats.",
  },
];

const testimonials = [
  {
    quote:
      "En deux mois, 7 de nos mots-clés principaux sont passés dans le Top 5. Le plan d'action priorisé nous a fait gagner un temps précieux.",
    name: "Camille D.",
    role: "Responsable marketing, e-commerce mode",
  },
  {
    quote:
      "L'audit SEO nous a permis de repérer des erreurs techniques que nous avions depuis des mois. Résultat visible dès les premières semaines.",
    name: "Yacine B.",
    role: "Fondateur, agence immobilière",
  },
  {
    quote:
      "Enfin un outil simple pour piloter le SEO de nos 8 sites clients depuis un seul endroit. Les rapports font gagner un temps fou.",
    name: "Sophie M.",
    role: "Directrice, agence digitale",
  },
];

const faqs = [
  {
    question: "Est-ce que RankFive peut vraiment me faire passer dans le Top 5 de Google ?",
    answer:
      "RankFive vous donne le suivi, l'audit et le plan d'action nécessaires pour optimiser votre site et améliorer vos positions. Le référencement dépend de nombreux facteurs (concurrence, qualité du contenu, autorité du domaine…), mais nos clients qui appliquent les recommandations constatent une progression mesurable de leurs positions au fil des semaines.",
  },
  {
    question: "Ai-je besoin de compétences techniques pour utiliser l'outil ?",
    answer:
      "Non. Chaque recommandation est expliquée en français clair, avec une priorité et une action concrète à mener. Aucune connaissance technique en développement n'est nécessaire.",
  },
  {
    question: "Puis-je suivre plusieurs sites ou clients ?",
    answer:
      "Oui. Les offres Starter, Pro et Agence permettent de suivre plusieurs sites depuis un même compte, avec des tableaux de bord dédiés pour chacun.",
  },
  {
    question: "Puis-je changer ou annuler mon abonnement à tout moment ?",
    answer:
      "Oui, vous pouvez changer d'offre ou annuler votre abonnement à tout moment depuis votre espace de facturation, sans engagement de durée.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-grid">
        <div className="hero-glow absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge variant="info" className="mb-5">
                <Sparkles className="h-3.5 w-3.5" />
                Inspiré des meilleurs outils SEO du marché
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Hissez votre site dans le{" "}
                <span className="text-indigo-600">Top 5 de Google</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-slate-600">
                RankFive est la plateforme SaaS tout-en-un qui suit vos
                positions, audite votre référencement technique et vous donne
                un plan d&apos;action clair pour propulser votre entreprise
                parmi les 5 premiers résultats Google.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/register" size="lg">
                  Démarrer gratuitement
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/pricing" variant="secondary" size="lg">
                  Voir les tarifs
                </ButtonLink>
              </div>
              <p className="mt-4 text-sm text-slate-500">
                Aucune carte bancaire requise · Configuration en 2 minutes
              </p>
            </div>

            {/* Hero visual */}
            <div className="relative">
              <Card className="p-5 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Suivi de positions</p>
                    <p className="text-lg font-semibold text-slate-900">monsite.fr</p>
                  </div>
                  <Badge variant="success">
                    <TrendingUp className="h-3.5 w-3.5" />
                    +12 positions ce mois
                  </Badge>
                </div>

                <div className="mt-5 space-y-3">
                  {[
                    { keyword: "plombier paris 15", before: 18, after: 3 },
                    { keyword: "rénovation salle de bain", before: 27, after: 5 },
                    { keyword: "devis plomberie en ligne", before: 41, after: 9 },
                  ].map((row) => (
                    <div key={row.keyword} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-slate-800">{row.keyword}</p>
                        <p className="text-xs text-slate-400">Google.fr · Desktop</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 line-through">#{row.before}</span>
                        <ArrowRight className="h-3 w-3 text-slate-400" />
                        <Badge variant={row.after <= 5 ? "success" : "info"}>#{row.after}</Badge>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3">
                  <Gauge className="h-8 w-8 text-indigo-600" />
                  <div>
                    <p className="text-sm font-semibold text-indigo-900">Score SEO : 87/100</p>
                    <p className="text-xs text-indigo-700">3 optimisations prioritaires identifiées</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 text-center sm:px-6 md:grid-cols-4">
          {[
            { value: "12 000+", label: "mots-clés suivis" },
            { value: "3 400+", label: "audits SEO réalisés" },
            { value: "x2,4", label: "de visibilité moyenne" },
            { value: "48h", label: "pour identifier vos priorités" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-bold text-slate-900 sm:text-3xl">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="fonctionnalites" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Tout ce qu&apos;il faut pour piloter votre référencement
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Une suite d&apos;outils inspirée des meilleures plateformes SEO,
            pensée pour les entreprises qui veulent des résultats concrets.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="comment-ca-marche" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Trois étapes vers le Top 5
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Une mise en place rapide, des résultats mesurables dans la durée.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative">
                <span className="text-5xl font-bold text-indigo-100">{step.number}</span>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <ButtonLink href="/register" size="lg">
              Lancer mon premier audit
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Product preview */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge variant="info" className="mb-4">
              <LineChart className="h-3.5 w-3.5" />
              Tableau de bord en temps réel
            </Badge>
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Visualisez votre progression, mot-clé par mot-clé
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Chaque mot-clé suivi dispose de son propre historique de
              position. Repérez immédiatement les requêtes qui entrent dans
              le Top 5 et celles qui nécessitent un travail supplémentaire.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Historique de position quotidien",
                "Comparaison avant / après vos optimisations",
                "Objectif Top 5 mis en évidence sur chaque graphique",
                "Export des rapports pour vos clients ou votre direction",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Mot-clé</p>
                <p className="text-base font-semibold text-slate-900">cabinet comptable lyon</p>
              </div>
              <Badge variant="success">
                <TrendingUp className="h-3.5 w-3.5" />
                Top 5 atteint
              </Badge>
            </div>
            <div className="mt-4 flex h-40 items-end gap-2">
              {[32, 28, 24, 19, 15, 11, 8, 6, 4, 3].map((pos, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-md bg-indigo-200"
                  style={{ height: `${100 - pos}%`, backgroundColor: pos <= 5 ? "#10b981" : undefined }}
                  title={`#${pos}`}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>Il y a 10 semaines</span>
              <span>Aujourd&apos;hui</span>
            </div>
          </Card>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Des offres adaptées à chaque ambition
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Commencez gratuitement, évoluez quand vous êtes prêt.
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
                    {plan.features.slice(0, 4).map((f) => (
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

          <div className="mt-8 text-center">
            <Link href="/pricing" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
              Comparer toutes les fonctionnalités →
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Ils ont rejoint le Top 5
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <Card key={t.name} className="p-6">
              <div className="flex gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Sparkles key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-sm text-slate-700">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-4">
                <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                <p className="text-xs text-slate-500">{t.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Questions fréquentes</h2>
          </div>
          <div className="mt-10 space-y-4">
            {faqs.map((faq) => (
              <Card key={faq.question} className="p-5">
                <h3 className="text-sm font-semibold text-slate-900">{faq.question}</h3>
                <p className="mt-2 text-sm text-slate-600">{faq.answer}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Card className="flex flex-col items-center gap-6 bg-indigo-600 p-10 text-center text-white sm:p-16">
          <ShieldCheck className="h-10 w-10" />
          <h2 className="text-3xl font-bold sm:text-4xl">
            Prêt à viser le Top 5 de Google ?
          </h2>
          <p className="max-w-xl text-indigo-100">
            Créez votre compte gratuitement, lancez votre premier audit SEO et
            découvrez exactement quoi corriger pour grimper dans les
            résultats de recherche.
          </p>
          <ButtonLink href="/register" variant="secondary" size="lg">
            Créer mon compte gratuit
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </Card>
      </section>
    </div>
  );
}
