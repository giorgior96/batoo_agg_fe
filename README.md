# Batoo Search Frontend

Production Next.js frontend for Batoo Search.

The app consumes the official Rails backend API:

```text
https://batoo-api.65-108-208-5.nip.io
```

## Stack

- Next.js App Router
- React
- TypeScript
- Plain CSS split under `src/styles`
- Typed API client under `src/lib/api`
- Vitest for unit tests

## Local Setup

```bash
npm ci
cp .env.example .env.local
npm run dev
```

The dev server runs on:

```text
http://localhost:3001
```

## Environment

Required:

```env
NEXT_PUBLIC_API_BASE_URL=https://batoo-api.65-108-208-5.nip.io
```

Optional:

```env
NEXT_PUBLIC_SITE_URL=https://batoo-fe.65-108-208-5.nip.io
```

Do not commit `.env` or `.env.local`.

## API Usage

The frontend uses only the Rails API contract.

Search:

```text
GET /api/v1/search
```

Filters:

```text
GET /api/v1/filters
```

Boat listings for the portal picker:

```text
GET /api/v1/boats/:boat_uid/listings
```

Health:

```text
GET /api/v1/health
```

All API calls go through:

```text
src/lib/api/client.ts
src/lib/api/search.ts
src/lib/api/boats.ts
src/lib/api/filters.ts
```

## Images

The Rails backend returns local image paths such as:

```text
/media/data/images/cache/<hash>
```

The frontend resolves relative media paths against `NEXT_PUBLIC_API_BASE_URL`, so images are loaded from the backend VPS:

```text
https://batoo-api.65-108-208-5.nip.io/media/...
```

External image URLs are left unchanged.

## Routes

- `/`
- `/search`

Supported search query params:

- `q`
- `builder`
- `model`
- `year_min`
- `year_max`
- `price_min`
- `price_max`
- `length_min`
- `length_max`
- `country`
- `source`
- `sort`
- `page`

## Commands

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run smoke:ui
```

## VPS Deploy Notes

Target layout:

```text
/srv/batoo-production/
  frontend/
  shared/
    env/frontend.env
    logs/
    backups/
    tmp/
```

Recommended runtime:

- systemd service: `batoo-frontend.service`
- internal port: `3001`
- public test host: `https://batoo-fe.65-108-208-5.nip.io`
- backend API: `https://batoo-api.65-108-208-5.nip.io`

Production env file on VPS:

```env
NEXT_PUBLIC_API_BASE_URL=https://batoo-api.65-108-208-5.nip.io
NEXT_PUBLIC_SITE_URL=https://batoo-fe.65-108-208-5.nip.io
PORT=3001
```

Build and run:

```bash
npm ci
npm run build
npm run start
```

Do not change `search.batoo.it` until the final domain switch is explicitly approved.

## Safety

Never commit:

- `.env` files
- secrets or credentials
- `.next`
- `node_modules`
- logs
- coverage reports
- screenshots under `tmp`
- generated archives or backups

## Verification

Expected smoke checks:

```bash
curl -I https://batoo-fe.65-108-208-5.nip.io/
curl -I "https://batoo-fe.65-108-208-5.nip.io/search?q=Pardo+43"
curl -fsS https://batoo-api.65-108-208-5.nip.io/api/v1/health
```
