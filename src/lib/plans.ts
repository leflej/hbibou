import type { Plan } from "@prisma/client";

export type PlanId = Plan;

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  price: number;
  priceLabel: string;
  cadence: string;
  maxProjects: number;
  maxKeywords: number;
  rankCheckFrequency: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
}

export const PLAN_ORDER: PlanId[] = ["FREE", "STARTER", "PRO", "AGENCY"];

export const PLANS: Record<PlanId, PlanDefinition> = {
  FREE: {
    id: "FREE",
    name: "Découverte",
    tagline: "Pour tester le pilotage de votre référencement",
    price: 0,
    priceLabel: "0€",
    cadence: "pour toujours",
    maxProjects: 1,
    maxKeywords: 5,
    rankCheckFrequency: "Suivi hebdomadaire",
    features: [
      "1 site suivi",
      "5 mots-clés suivis",
      "Suivi de position hebdomadaire",
      "1 audit SEO par mois",
      "Recommandations de base",
    ],
    cta: "Commencer gratuitement",
  },
  STARTER: {
    id: "STARTER",
    name: "Starter",
    tagline: "Pour les indépendants et petites entreprises locales",
    price: 19,
    priceLabel: "19€",
    cadence: "/ mois",
    maxProjects: 3,
    maxKeywords: 50,
    rankCheckFrequency: "Suivi quotidien",
    features: [
      "3 sites suivis",
      "50 mots-clés suivis",
      "Suivi de position quotidien",
      "Audits SEO illimités",
      "Plan d'action prioritaire « Top 5 »",
      "Alertes par e-mail",
    ],
    cta: "Démarrer l'essai",
  },
  PRO: {
    id: "PRO",
    name: "Pro",
    tagline: "Pour les équipes marketing qui veulent dominer Google",
    price: 49,
    priceLabel: "49€",
    cadence: "/ mois",
    maxProjects: 10,
    maxKeywords: 250,
    rankCheckFrequency: "Suivi quotidien",
    highlighted: true,
    features: [
      "10 sites suivis",
      "250 mots-clés suivis",
      "Suivi de position quotidien",
      "Audits SEO illimités + historique",
      "Analyse des concurrents",
      "Rapports exportables",
      "Support prioritaire",
    ],
    cta: "Choisir Pro",
  },
  AGENCY: {
    id: "AGENCY",
    name: "Agence",
    tagline: "Pour les agences qui gèrent plusieurs clients",
    price: 149,
    priceLabel: "149€",
    cadence: "/ mois",
    maxProjects: 50,
    maxKeywords: 2000,
    rankCheckFrequency: "Suivi quotidien",
    features: [
      "50 sites suivis",
      "2000 mots-clés suivis",
      "Suivi de position quotidien",
      "Analyse des concurrents avancée",
      "Rapports en marque blanche",
      "Multi-utilisateurs",
      "Support dédié",
    ],
    cta: "Choisir Agence",
  },
};

export function getPlan(plan: PlanId): PlanDefinition {
  return PLANS[plan];
}
