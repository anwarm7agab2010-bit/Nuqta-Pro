# Nuqta Pro

Arabic-first multi-tenant loyalty SaaS for stores. Each store has isolated customers, loyalty cards, stamps and rewards.

## Stack
Node.js, Express, PostgreSQL, JWT, responsive HTML/CSS/JS.

## Local setup
1. Install Node.js 20+ and PostgreSQL.
2. Copy .env.example to .env and set DATABASE_URL and JWT_SECRET (32+ chars).
3. Run npm install.
4. Run npm run db:init.
5. Run npm start and open http://localhost:10000.

## Render
Use render.yaml. Create a managed PostgreSQL database in Render and set DATABASE_URL on the web service to its Internal Database URL. Set a strong JWT_SECRET. Do not commit .env.

This is the first MVP foundation. Before production use, add verified email, staff roles, audit logs, backups, billing, monitoring and full test coverage.
