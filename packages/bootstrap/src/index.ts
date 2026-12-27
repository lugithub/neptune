import { Effect } from 'effect';

export const bootstrapMessage = 'bootstrap: ready';

export const bootstrap: Effect.Effect<void> = Effect.gen(function* () {
  yield* Effect.log(bootstrapMessage);
});
