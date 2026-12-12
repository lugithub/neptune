import postgres from 'postgres';
import { Console, Effect, Layer } from 'effect';
import { Database } from './Database';

export const databaseLive = Layer.effect(
  Database,
  Effect.acquireRelease(
    Effect.sync(() =>
      postgres({
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 5432),
        database: process.env.DB_NAME ?? 'neptune',
        username: process.env.DB_USER ?? 'admin_user',
        password: process.env.DB_PASSWORD ?? 'StrongPassword123!',
        ssl: false,
        max: 10,
      }),
    ),
    sql =>
      Effect.promise(() => sql.end()).pipe(
        Effect.flatMap(() => Console.log('db live closed')),
      ),
  ).pipe(Effect.map(sql => ({ sql }))),
);
