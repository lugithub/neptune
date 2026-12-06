import { Context, Effect, Layer } from "effect"

export interface Greeting {
  readonly message: string
}

/** A sample Effect service: anything in the workspace can depend on it. */
export class Greeter extends Context.Service<
  Greeter,
  {
    readonly greet: (name: string) => Effect.Effect<Greeting>
  }
>()("@neptune/core/Greeter") {}

export const GreeterLive = Layer.succeed(Greeter, {
  greet: (name) => Effect.succeed({ message: `Hello, ${name}!` }),
})

/** An Effect program that requires the Greeter service. */
export const greet = (name: string) =>
  Effect.gen(function* () {
    const greeter = yield* Greeter
    return yield* greeter.greet(name)
  })

/** Convenience runner with the live layer provided. */
export const greetRun = (name: string): Promise<Greeting> =>
  Effect.runPromise(greet(name).pipe(Effect.provide(GreeterLive)))
