# Hbibou - Controle d'acces residence

Application de controle d'acces pour la securite d'une residence : verification des vehicules
au niveau de la barriere par recherche de matricule, gestion des residents/immeubles/appartements,
et alertes automatiques lorsque qu'un resident possede plusieurs vehicules.

## Architecture

Monorepo en deux modules :

- `backend/` : API REST (Node.js, Express, TypeScript, Prisma, SQLite)
- `frontend/` : Interface web (React, Vite, TypeScript, Tailwind CSS)

### Modeles de donnees

`Immeuble (Building)` -> `Appartement (Apartment)` -> `Resident` -> `Vehicule (Vehicle)`

## Fonctionnalites

- **Controle d'acces** : saisie/scan d'un matricule -> affiche immeuble, appartement, etage,
  nom et telephone du resident, et indique si l'acces est autorise.
- **Gestion des residents** : creation/suppression des immeubles, appartements et residents.
- **Gestion des vehicules** : enregistrement d'un vehicule pour un resident.
- **Alertes automatiques** : lorsqu'un resident enregistre plus d'un vehicule, une alerte
  s'affiche immediatement et le resident apparait dans le tableau de bord "Alertes".

## Demarrage

### Backend

```bash
cd backend
npm install
npx prisma migrate dev   # cree la base SQLite et applique le schema
npm run seed              # donnees de demo
npm run dev                # demarre l'API sur http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
npm run dev   # demarre sur http://localhost:5173 (proxy /api -> backend:4000)
```

## API

| Methode | Route | Description |
| --- | --- | --- |
| GET | `/api/vehicles/lookup/:plate` | Recherche par matricule (controle barriere) |
| GET/POST/DELETE | `/api/buildings` | Gestion des immeubles |
| GET/POST/DELETE | `/api/apartments` | Gestion des appartements |
| GET/POST/DELETE | `/api/residents` | Gestion des residents |
| GET/POST/DELETE | `/api/vehicles` | Gestion des vehicules |
| GET | `/api/alerts/multi-vehicle` | Residents possedant plusieurs vehicules |

## Pistes d'evolution

- Authentification pour l'agent de securite
- Lecture automatique de plaque (camera + OCR)
- Historique des entrees/sorties
- Limite configurable du nombre de vehicules par resident
