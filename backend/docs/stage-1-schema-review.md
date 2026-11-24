# Stage 1 schema and API contract review

## Static validation performed
- OpenAPI document parses as YAML and declares OpenAPI 3.1.0.
- 38 API paths and 22 component schemas were found.
- All 81 local JSON references resolve.
- Prisma draft contains 46 models and 23 enums.
- Prisma CLI validation has **not** been run: the CLI is not installed in the validation environment. Run `npx prisma format` and `npx prisma validate` with the version pinned by the project before treating the schema as executable.

## Required database-level safeguards
Add and test these in reviewed PostgreSQL migrations:
- Inventory: `quantity >= 0`, `reserved_quantity >= 0`, and `reserved_quantity <= quantity`.
- Cart/order/quote/reservation quantities must be positive.
- Monetary amounts must be nonnegative.
- Active price windows for a product must not overlap. Use a PostgreSQL exclusion constraint (with an appropriate range/index strategy) or a transaction-safe equivalent.
- Review nullable composite uniqueness for `ProductCompatibility(year_from, year_to)`; PostgreSQL permits multiple NULL-containing unique tuples by default. Use partial indexes or explicit service rules if duplicate open-ended ranges are invalid.
- Review nullable `PaymentWebhookEvent.event_id` uniqueness and define the provider's idempotency key policy explicitly.

## Service-layer invariants
- Inventory reservation/release/consume must be atomic and idempotent.
- Quote creation does not reserve stock; conversion to an order follows the approved reservation policy.
- Order line items snapshot product identity, SKU, specs, quantity and agreed price.
- Payment amount is recalculated from persisted order data; never trust client-submitted totals.
- Provider callbacks must be authenticated and idempotent.
- Guest quote/warranty tracking must verify ownership before returning personal or order details.
- OTP codes and session tokens must be hashed at rest, expire, and be rate-limited.
- Admin authorization must be enforced server-side through RBAC; record sensitive actions in the audit log.

## Deployment blockers
- Replace the OpenAPI placeholder `https://api.example.com/api/v1` after hosting is selected.
- Pin the Prisma version and validate/format the schema.
- Select and test SMS, payment and object-storage providers before enabling those integrations.
- Generate migrations, inspect SQL, and run integration tests against a disposable PostgreSQL database before any production migration.

## Scope boundary
This review is a static design review, not a successful Prisma validation, migration test, security audit, or production-readiness approval.


## Validation run — 2026-11-24
- OpenAPI YAML parser: PASS (PyYAML); parsed as OpenAPI 3.1.0.
- OpenAPI structural inventory: 38 paths, 40 HTTP operations, 22 component schemas.
- All 81 local component references resolve.
- All operations define responses and summaries.
- No duplicate model/enum declarations found in the Prisma text.
- Prisma static structural checks: 46 models, 23 enums; balanced block braces; no unknown field types; 61 explicit relations have existing targets and local FK fields; opposite relation fields were found.
- Prisma CLI validation: BLOCKED. Attempted `npx --yes prisma@6.19.0 validate`, but package retrieval did not complete before timeout. This is not a schema validation pass.
- OpenAPI `operationId` values are currently absent. This is valid but adding stable IDs is recommended before generating typed clients.

The results above are static checks only. They do not replace Prisma CLI validation, OpenAPI 3.1 conformance validation with a dedicated validator, or PostgreSQL migration/integration tests.

## Follow-up automation — 2026-11-24
- Added a GitHub Actions workflow at `.github/workflows/backend-schema-validation.yml`. It runs Prisma CLI validation on pushes and pull requests that change `backend/prisma/**`.
- Pinned the Prisma CLI to `6.19.0` in `backend/package.json` and added `db:validate` / `db:format` scripts.
- The workflow is intentionally scoped to schema changes; it has not run yet because `backend/prisma/schema.prisma` has not been committed to this branch.
- The local draft schema and OpenAPI document still need to be added to the branch before the CI validation can produce a result.
- Local CLI validation remains blocked by package-download timeout. No pass is claimed.
