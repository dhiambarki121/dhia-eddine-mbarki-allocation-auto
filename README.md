
# AutoLoc — Application Web de Location de Véhicules

Application full-stack de gestion et de réservation de véhicules développée avec **Angular**, **Spring Boot** et **PostgreSQL**, documentée avec **Swagger UI**, conteneurisée avec **Docker Compose** et déployée en production (Cloudflare Pages, Render, Neon).

---

## Déploiement en Production (Bonus)

- **Application Web (Cloudflare Pages)** : https://auto-loc-front.pages.dev/
- **API REST & Swagger UI (Render)** : https://auto-loc-api.onrender.com/api/swagger-ui/index.html
- **Base de données (Neon PostgreSQL)** : Base PostgreSQL managée sur Neon

---

## Fonctionnalités et Principes Techniques

### Frontend (Angular)
- **Composants réutilisables** : architecture modulaire (`CarCardComponent`, `HeaderComponent`, `FooterComponent`, `CatalogueComponent`, `CarDetailComponent`, `UserSpaceComponent`, `AdminSpaceComponent`) avec communication `@Input()` / `@Output()`.
- **Directives & Pipe personnalisé** : directives structurelles modernes (`@if`, `@for`) et pipe personnalisé `tndPrice` pour le formatage monétaire en Dinars Tunisiens (`TND`).
- **Services & Injection de dépendances** : `CarService`, `AllocationService`, `AuthService` injectés via `inject()`.
- **Gestion d'état réactive** : utilisation de `signal()` et `computed()` pour synchroniser l'état des véhicules, filtres, réservations et chargements.
- **Routage & Sécurité (Bonus)** : routes paramétrées (`/cars/:id`), `authGuard`, `adminGuard` et `authInterceptor` (injection automatique du token JWT et gestion centralisée des erreurs HTTP).
- **Formulaires réactifs** : `ReactiveFormsModule` avec validateur personnalisé de plage de dates (`endDate >= startDate`).
- **Tests unitaires** : suite de tests automatisés avec Vitest / Angular TestBed couvrant les composants et services.

### Backend (Spring Boot) & API REST
- **CRUD complet sur 2 entités** :
  - **Véhicules (`/api/cars`)** : consultation filtrée (`GET`), détail (`GET /{id}`), création (`POST`), modification (`PUT /{id}`), suppression (`DELETE /{id}`).
  - **Allocations (`/api/allocations`)** : soumission (`POST`), historique et locations actives (`GET`), validation/refus/retour (`PATCH`), annulation/suppression (`DELETE /{id}`).
- **Documentation OpenAPI / Swagger UI** : endpoints documentés avec descriptions, paramètres, schémas et codes HTTP.

---

## Déploiement Local avec Docker

### Prérequis
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (avec Docker Compose v2)
- Git

### Installation et Lancement
1. Cloner le dépôt :
   ```bash
   git clone [https://github.com/dhiambarki121/dhia-eddine-mbarki-allocation-auto.git](https://github.com/dhiambarki121/dhia-eddine-mbarki-allocation-auto.git)
   cd dhia-eddine-mbarki-auto-loc
