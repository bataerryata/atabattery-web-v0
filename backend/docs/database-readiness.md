# Database readiness foundation

This stage wires the backend to the Prisma Client without provisioning a database or applying migrations.

## Runtime behavior

- `GET /api/v1/health` is a liveness endpoint. It confirms that the Node.js process is responding and does not depend on PostgreSQL.
- `GET /api/v1/ready` runs a lightweight `SELECT 1` through Prisma. It returns HTTP 200 only when PostgreSQL is reachable; otherwise it returns HTTP 503 without exposing connection details.
- SIGINT and SIGTERM trigger graceful HTTP server shutdown followed by Prisma disconnection.

## Local setup

1. Use Node.js 22 or newer.
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` to a PostgreSQL database you control. Never commit real credentials.
4. Install dependencies with `npm install`.
5. Generate Prisma Client with `npm run db:generate`.
6. Validate the schema with `npm run db:validate`.
7. Start the API with `npm run dev`.

## Deliberate limitations

- No production database URL is configured in the repository.
- No migration has been generated or applied.
- No seed data is inserted.
- The readiness endpoint is not proof that migrations are current; migration deployment is a separate controlled stage.
- Do not add real product data, prices, stock, or warranty terms until they are verified from official company sources.

## Next gate

Before creating the first migration, review database constraints and decide the PostgreSQL hosting/provider, backup policy, and deployment environment. Then provision a non-production database and test migrations against it.
