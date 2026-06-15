/**
 * Moteur de suivi de positionnement.
 *
 * Le suivi de position Google en temps réel nécessite normalement un
 * fournisseur SERP tiers (ex: SerpApi, DataForSEO). Pour cette application,
 * on simule une évolution réaliste des positions, influencée par le score
 * d'audit SEO du site : un meilleur score augmente la probabilité de
 * progresser vers le top 5. La logique est isolée ici pour pouvoir être
 * remplacée par un vrai appel API sans changer le reste de l'application.
 */

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/**
 * Position de départ déterministe basée sur le mot-clé et le domaine,
 * comprise entre 8 et 95.
 */
export function initialPosition(keyword: string, domain: string): number {
  const seed = hashString(`${domain}:${keyword.toLowerCase().trim()}`);
  const rand = seededRandom(seed || 1);
  return Math.floor(8 + rand() * 88);
}

/**
 * Calcule la prochaine position simulée à partir de la position actuelle.
 * Un score d'audit élevé (0-100) augmente la probabilité de progresser.
 */
export function nextPosition(
  currentPosition: number,
  auditScore: number | null,
  randomSeed?: number
): number {
  const rand = seededRandom(randomSeed ?? Date.now() % 2147483647);
  const score = auditScore ?? 50;

  // Probabilité de progression entre 35% (score 0) et 75% (score 100)
  const improveProbability = 0.35 + (score / 100) * 0.4;

  const roll = rand();
  let delta = 0;

  if (roll < improveProbability) {
    // Progression: plus on est loin du top, plus le pas peut être grand
    const maxStep = currentPosition > 20 ? 4 : 2;
    delta = -Math.ceil(rand() * maxStep);
  } else {
    const maxStep = currentPosition < 10 ? 1 : 3;
    delta = Math.ceil(rand() * maxStep);
  }

  const next = currentPosition + delta;
  return Math.min(100, Math.max(1, next));
}

export interface TrendInfo {
  current: number;
  previous: number | null;
  delta: number | null;
  inTopFive: boolean;
  inTopTen: boolean;
}

export function getTrend(snapshots: { position: number }[]): TrendInfo {
  const current = snapshots[snapshots.length - 1]?.position ?? 100;
  const previous = snapshots.length > 1 ? snapshots[snapshots.length - 2].position : null;
  const delta = previous !== null ? previous - current : null; // positive = improvement
  return {
    current,
    previous,
    delta,
    inTopFive: current <= 5,
    inTopTen: current <= 10,
  };
}
