# RankFive

RankFive est une application SaaS sur abonnement qui aide les entreprises à
positionner leur site web dans le **Top 5 de Google**. Elle combine un audit
SEO technique réel, un suivi de positionnement par mot-clé, et une gestion
d'abonnement (Stripe) avec plusieurs offres.

## Fonctionnalités

- **Audit SEO** : analyse en direct d'une URL (titre, meta description, Hn,
  contenu, balises alt, canonical, viewport, données structurées, Open
  Graph, indexabilité, HTTPS...) avec un score sur 100 et des recommandations.
- **Suivi de mots-clés** : positionnement par mot-clé et par site, historique
  et graphique d'évolution, mise en avant du Top 5 / Top 10.
- **Gestion multi-sites** : chaque utilisateur peut suivre plusieurs sites
  selon son offre.
- **Abonnement & facturation** : 4 offres (Découverte, Starter, Pro, Agence)
  avec intégration Stripe (mode démo si Stripe n'est pas configuré).
- **Compte utilisateur** : authentification par e-mail/mot de passe (JWT +
  cookies httpOnly), gestion du profil et du mot de passe.

## Stack technique

- [Next.js](https://nextjs.org) (App Router, TypeScript, Turbopack)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Prisma](https://www.prisma.io) + SQLite
- [Stripe](https://stripe.com) pour la facturation par abonnement
- [Cheerio](https://cheerio.js.org) pour l'analyse HTML des audits SEO

## Démarrage

### 1. Installer les dépendances

```bash
npm install
```

### 2. Configurer les variables d'environnement

Copiez `.env.example` vers `.env` et complétez les valeurs :

```bash
cp .env.example .env
```

- `DATABASE_URL` : chemin de la base SQLite (par défaut `file:./dev.db`).
- `AUTH_SECRET` : secret utilisé pour signer les sessions JWT. Générez-en un
  avec `openssl rand -hex 32`.
- `NEXT_PUBLIC_APP_URL` : URL de base de l'application (ex.
  `http://localhost:3000`).
- Variables Stripe (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
  `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_PRICE_STARTER`,
  `STRIPE_PRICE_PRO`, `STRIPE_PRICE_AGENCY`) : optionnelles. Sans ces
  valeurs, le changement d'offre fonctionne en **mode démo** (mise à jour
  directe en base, sans paiement réel), ce qui permet de tester l'app sans
  compte Stripe.

### 3. Initialiser la base de données

```bash
npx prisma migrate deploy
```

### 4. Lancer le serveur de développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

## Scripts utiles

- `npm run dev` — démarre le serveur de développement (Turbopack)
- `npm run build` — build de production
- `npm run start` — démarre le serveur de production
- `npm run lint` — vérifie le code avec ESLint
- `npx prisma studio` — explorateur de la base de données
