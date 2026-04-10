# Axulith User Service

`user-service` is the owner of user-domain data in Axulith.

It currently manages:
- user records keyed by `authUserId`
- profile fields such as `email` and `displayName`
- user lifecycle `status`
- user `roles`

It does not own:
- credentials
- token validation
- session lifecycle
- GraphQL exposure

Service-specific rules: [`AGENTS.md`](./AGENTS.md). Platform rules: [`../AGENTS.md`](../AGENTS.md).

## Stack

- NestJS
- gRPC with protobuf contracts
- Prisma
- PostgreSQL
- TypeScript

## Runtime Endpoints

- HTTP health: `http://localhost:3002/health`
- gRPC: `0.0.0.0:50052`

In Docker Compose, the gateway should reach this service through `user-service:50052`.

## Persistence

Prisma schema source of truth: [`prisma/schema.prisma`](./prisma/schema.prisma)

Current `User` fields:
- `id`
- `authUserId`
- `email`
- `displayName`
- `status`
- `roles`
- `createdAt`
- `updatedAt`

Current role values:
- `MEMBER`
- `ADMIN`
- `MANAGER`
- `SUPPORT`

Default role:
- `MEMBER`

## Contract

Proto source of truth in the monorepo: [`../contracts/users/v1/users.proto`](../contracts/users/v1/users.proto)

Vendored copy used when `user-service` builds outside the monorepo:
- [`contracts/users/v1/users.proto`](./contracts/users/v1/users.proto)

Generated TypeScript transport artifacts:
- [`src/grpc/generated/users/v1/users.ts`](./src/grpc/generated/users/v1/users.ts)

Current RPC methods:
- `GetUserByAuthId(authUserId)`
- `UpsertUserByAuthId(authUserId, email, displayName, roles)`

The service returns user data with:
- `id`
- `authUserId`
- `email`
- `displayName`
- `status`
- `roles`


## Module Structure

The service is organized by capability-focused modules:
- `health`: liveness/readiness endpoint
- `profiles`: user profile retrieval and upsert flows

`profiles` is split into explicit layers and capability folders:
- `get-user-by-auth-id` (transport + application)
- `upsert-user-by-auth-id` (transport + application)
- `domain` policies/mappers for profile invariants
- `infrastructure` repository implementation for persistence

## Configuration

Copy [`./.env.example`](./.env.example) to `.env` when running the service outside Docker.

Important variables:
- `PORT`: HTTP port for health checks
- `NODE_ENV`: runtime mode
- `USER_GRPC_URL`: gRPC bind address
- `DATABASE_URL`: Prisma datasource
- `GATEWAY_INTERNAL_URL`: internal gateway reference

## Local Development

Install dependencies:

```bash
pnpm install
pnpm run contracts:sync
pnpm run prisma:generate
pnpm run proto:generate
```

Sync schema to the current database:

```bash
pnpm run prisma:push
```

Run locally:

```bash
pnpm run start
pnpm run start:dev
pnpm run build
pnpm run start:prod
```

Run tests:

```bash
pnpm run test
pnpm run test:e2e
pnpm run test:cov
```

## Docker

This service has its own image definition in [`Dockerfile`](./Dockerfile).

From the repository root:

```bash
docker compose --profile dev up --build postgres user-service-dev
docker compose --profile prod up --build postgres user-service
```

In dev mode, Compose currently runs:
- `pnpm install`
- `pnpm run prisma:push`
- `pnpm run start:dev`

## Notes

- `user-service` owns user-domain truth, not auth truth.
- Auth and user domains are linked through references like `authUserId`, not cross-service joins.
- If the user proto changes, update the shared contract first and then refresh the vendored service copy.
