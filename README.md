# Smart Grocery List & Inventory Manager

A household-aware grocery and pantry manager with stock lots, expiry alerts, restock suggestions, recipes, price history, receipt capture, barcode lookup, and an installable offline-capable PWA.

## Run with Docker (recommended)

1. Copy `.env.example` to `.env`.
2. Run:

```bash
docker compose up --build
```

3. Open http://localhost:3000. API docs for ingestion are at http://localhost:8000/docs.

Demo login: **demo@grocery.app** / **Demo@1234**

The API container applies the Prisma schema and idempotent seed data before starting.

## Run locally without Docker

Requirements: Node.js 20+, npm, Python 3.11+, PostgreSQL 16+, Redis 7+.

```bash
cp .env.example .env
# Start PostgreSQL and Redis, then set DATABASE_URL for localhost.
cd apps/api
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run start:dev
```

In another terminal:

```bash
cd apps/ingest
python -m venv .venv
# Windows: .venv\\Scripts\\activate
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

In another terminal:

```bash
cd apps/web
npm install
npm run dev
```

For local web development, set `API_INTERNAL_URL=http://localhost:4000` in `apps/web/.env.local`.

## API overview

All protected endpoints use `Authorization: Bearer <JWT>`.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Households | `POST /households`, `GET /households`, `POST /households/:id/invite` |
| Inventory | `POST /inventory/items`, `GET /inventory/items`, `PATCH /inventory/items/:id`, `POST /inventory/lots`, `POST /inventory/consume`, `GET /inventory/overview` |
| Lists | `GET /list/current`, `POST /list/:listId/add`, `PATCH /list/entry/:id/check`, `DELETE /list/entry/:id` |
| Suggestions | `GET /suggest/restocks`, `POST /suggest/apply` |
| Recipes | `GET /recipes`, `POST /recipes`, `POST /recipes/:recipeId/add-to-list` |
| Prices | `GET /prices/item/:itemId/history`, `POST /prices` |
| Import | `POST /import/receipt` (multipart `file`), `GET /import/barcode/:code` |
| Notifications | `GET /notifications` |

## Product notes

- Household membership is enforced on household-scoped operations.
- Inventory is lot-based. Remaining quantity is `qty - consumedQty`.
- Offline list and pantry snapshots are cached in IndexedDB. List check actions are queued and synchronized on reconnect.
- Receipt parsing currently returns a deterministic demo extraction payload (not optical recognition); its response contract is ready to replace with Tesseract or PaddleOCR. The Redis worker processes queued household digest jobs.
- Barcode support includes a small sample catalogue and a graceful unknown-code response.
- Configure a strong `JWT_SECRET` and production-grade secrets before deployment.
