import { Effect, Layer } from 'effect';
import { Database } from './Database';
import type postgres from 'postgres';

// A fake `sql` instance: every query rejects, `end` resolves.
// `postgres.Sql` is a callable tagged-template function, so the stub
// must be callable too — a plain object can't satisfy the type.
const a = (): ReturnType<typeof postgres> =>
  Object.assign(() => Promise.reject(new Error('Connection refused')), {
    begin: () => Promise.reject(new Error('Connection refused')),
    end: () => Promise.resolve(void 0),
  }) as unknown as ReturnType<typeof postgres>;

export const databaseFailing = Layer.effect(
  Database,
  Effect.acquireRelease(Effect.sync(a), sql =>
    Effect.promise(() => sql.end()),
  ).pipe(Effect.map(sql => ({ sql }))),
);
