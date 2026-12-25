import { Effect, Context, Layer } from 'effect';

class A extends Context.Service<A, { readonly a: number }>()('A') {}

class B extends Context.Service<B, { readonly b: string }>()('B') {}

class C extends Context.Service<C, { readonly c: boolean }>()('C') {}

let initCount = 0;

const ALive = Layer.effect(
  A,
  Effect.succeed({ a: 5 }).pipe(
    Effect.tap(() => Effect.log('initialized')),
    Effect.tap(() => Effect.sync(() => initCount++)),
  ),
);

const BLive = Layer.effect(
  B,
  Effect.gen(function* () {
    const { a } = yield* A;
    return { b: String(a) };
  }),
);

const CLive = Layer.effect(
  C,
  Effect.gen(function* () {
    const { a } = yield* A;
    return { c: a > 0 };
  }),
);

const layer = Layer.merge(
  Layer.provide(BLive, Layer.fresh(ALive)),
  Layer.provide(CLive, ALive),
);

// const program = Effect.gen(function* () {
//   yield* B;
//   yield* C;
// });

// const runnable = Effect.provide(program, layer);

const runnable = Effect.gen(function* () {
  const a = yield* Effect.provide(A, ALive);
  yield* Effect.provide(A, ALive);
});

export const job = runnable;
export const getinitCount = () => initCount;

/*
Output:
timestamp=... level=INFO fiber=#2 message=initialized
*/

// ALive is only built once, no matter how many layers depend on it
initCount; // => 1
