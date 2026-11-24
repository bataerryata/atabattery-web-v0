# ATA Battery Backend Foundation

This directory is the isolated backend foundation for ATA Battery.

## Architecture decisions
- Runtime: Node.js + Express + TypeScript
- Database: PostgreSQL
- ORM: Prisma
- API style: REST, versioned under /api/v1
- Monetary storage: IRR (rial); UI may display toman
- Product/catalog data is authoritative in the backend; no invented product facts
- Inventory is manually managed; unknown stock is distinct from out-of-stock
- Sales flow supports both direct orders and quote/inquiry requests
- OTP SMS and payment providers remain unconfigured adapters until vendors are selected and tested
- Object storage is used for uploaded media; binary files are not stored in PostgreSQL

## Safety gates
1. Validate the Prisma schema with the project's selected Prisma CLI version.
2. Review generated SQL migrations before applying them.
3. Add database constraints for inventory quantities, active price-window overlap, positive quantities, and nonnegative monetary amounts.
4. Enforce atomic inventory reservations and idempotent payment callbacks server-side.
5. Enforce RBAC, OTP throttling, audit logging, and verified access to guest quote/warranty tracking.
6. Keep payment initiation disabled until a real provider is selected and sandbox/live verification is complete.

## Current status
This is a specification/foundation branch only. No database has been provisioned, no migrations have been applied, and no SMS/payment integration is active. The production frontend and main branch are unchanged.
