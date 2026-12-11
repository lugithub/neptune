import postgres from 'postgres';
import { Effect, Layer } from 'effect';
import { Database } from './Database';

export const databaseLive = Layer.effect(
  Database,
  Effect.acquireRelease(
    Effect.sync(() =>
      postgres({
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 5432),
        database: process.env.DB_NAME ?? 'orders',
        username: process.env.DB_USER ?? 'postgres',
        password: process.env.DB_PASSWORD ?? '',
        max: 10,
      })
    ),
    sql => Effect.promise(() => sql.end())
  ).pipe(Effect.map(sql => ({ sql })))
);
