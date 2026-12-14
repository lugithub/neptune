# neptune

A pnpm monorepo workspace: TypeScript + Effect + React + Express.

## Layout

```
apps/
  web/        React 19 + Vite frontend (port 5173, proxies /api -> 3001)
  api/        Express 5 API (port 3001), uses @neptune/core
packages/
  core/       Effect-based shared logic (services, layers)
  ui/         Shared React components
```

## Getting started

```sh
pnpm clean
pnpm install
pnpm dev         # run all apps in parallel
pnpm build       # build every workspace, dependencies first
pnpm typecheck   # typecheck every workspace
```

## Versions

- TypeScript ^7.0.2
- Effect ^4.2.0
- React ^19.3.1
- Express ^5.3.0
- Vite ^8.4.1
- pnpm 12 (see packageManager in package.json)

## Db scripts

```
CREATE TABLE orders (
id VARCHAR(100) PRIMARY KEY,
customer_id VARCHAR(100) NOT NULL,
amount NUMERIC(12, 2) NOT NULL,
currency VARCHAR(3) NOT NULL,
status VARCHAR(20) NOT NULL,
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

delete from orders;
select \* from orders;
```

```
CREATE TABLE order_items (
  id          VARCHAR(100) PRIMARY KEY,
  order_id    VARCHAR(100) NOT NULL REFERENCES orders(id),
  product_id  VARCHAR(100) NOT NULL,
  quantity    NUMERIC(12, 2) NOT NULL,
  unit_price  NUMERIC(12, 2) NOT NULL
);
```
