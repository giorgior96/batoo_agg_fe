# VPS Frontend Deploy

This document describes the dedicated frontend deployment for Batoo Search.

## Source

GitHub:

```text
https://github.com/giorgior96/batoo_agg_fe
```

Local source:

```text
/home/giotti/batoo-frontend-production
```

## Target

```text
/srv/batoo-production/frontend
```

Shared production files:

```text
/srv/batoo-production/shared/env/frontend.env
/srv/batoo-production/shared/logs
/srv/batoo-production/shared/backups
```

## Runtime

- Node.js 20 or newer.
- Next.js started through systemd.
- Internal port: `3001`.
- Public test host: `https://batoo-fe.65-108-208-5.nip.io`.

## Environment

```env
NEXT_PUBLIC_API_BASE_URL=https://batoo-api.65-108-208-5.nip.io
NEXT_PUBLIC_SITE_URL=https://batoo-fe.65-108-208-5.nip.io
PORT=3001
```

## Deploy Flow

1. Pull or clone the GitHub repo into `/srv/batoo-production/frontend`.
2. Write environment variables to `/srv/batoo-production/shared/env/frontend.env`.
3. Run `npm ci`.
4. Run `npm run build`.
5. Start `batoo-frontend.service`.
6. Proxy Nginx to `127.0.0.1:3001`.
7. Issue a Let's Encrypt certificate for `batoo-fe.65-108-208-5.nip.io`.
8. Smoke test `/` and `/search?q=Pardo+43`.

## Guardrails

- Do not modify the Rails backend deployment.
- Do not reactivate legacy Python services.
- Do not change `search.batoo.it` without explicit approval.
- Do not commit env files, build output, cache, screenshots, logs or generated archives.
