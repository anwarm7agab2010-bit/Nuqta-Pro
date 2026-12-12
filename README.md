# Nuqta Pro

Arabic-first, RTL loyalty platform for merchants. The repository currently contains an MVP foundation with a React/Vite dashboard, an Express API, Supabase authentication and database schema, and a Render deployment blueprint.

## Repository layout

- `web/`: React, TypeScript, Vite and Tailwind dashboard.
- `api/`: Express API and scheduled notification job.
- `api/supabase/schema.sql`: database tables, indexes, row-level security policies and loyalty-stamp RPC.
- `render.yaml`: Render web service, static site and cron job definitions.

## Local development

Requirements: Node.js 20 or newer, npm, and a Supabase project.

### API

1. Copy `api/.env.example` to `api/.env`.
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `APP_ORIGIN`.
3. Install and run:

```bash
cd api
npm install
npm run typecheck
npm run build
npm start
```

The API health endpoint is `/health`.

### Database

Open the Supabase SQL Editor and run `api/supabase/schema.sql` against the intended project. Review the SQL and RLS policies before using real customer data.

### Web

1. Copy `web/.env.example` to `web/.env`.
2. Set `VITE_API_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`.
3. Install and run:

```bash
cd web
npm install
npm run typecheck
npm run build
npm run dev
```

Only the Supabase publishable/anon key belongs in the browser. Never put the Supabase service-role key or payment secrets in any `VITE_*` variable.

## Render deployment

The root `render.yaml` defines:
- `nuqta-pro-api`: Node API.
- `nuqta-pro-web`: static frontend.
- `nuqta-pro-cron`: daily notification queue job.

Connect this repository to Render and create the Blueprint from `render.yaml`. The initial Blueprint plan previously reported `need_payment_info`; Render requires billing details before it will provision the API and cron resources. No production URL is available until the Blueprint is successfully planned, approved, deployed and verified.

Set all required environment variables in the Render Dashboard. Do not commit secrets. Set `VITE_API_URL` to the deployed API origin and `APP_ORIGIN` to the frontend origin. Configure Supabase URL and keys on the API and frontend separately.

## External integrations and production readiness

The current code is an MVP foundation, not a fully verified production payment or wallet system.

- Esaalat session creation and webhook verification require validation against the provider's official API contract and a real sandbox test.
- Floosak and Kuraimi payment flows require provider-specific API credentials, documentation and implementation.
- Google Wallet requires an issuer account, service account and a configured loyalty class.
- Apple Wallet pass generation and signing certificates are not yet implemented.
- SMS delivery, wallet push updates, comprehensive analytics, role management, audit trails, backups, monitoring and end-to-end tests remain to be completed.
- Review database policies and backend authorization before onboarding real merchants or customers.

Do not accept real payments or store sensitive customer information until the relevant integrations and security controls have been independently tested.
