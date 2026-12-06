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
