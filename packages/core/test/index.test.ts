import { Effect, Layer } from "effect"
import { describe, expect, it } from "vitest"
import { greet, greetRun, Greeter, GreeterLive } from "../src/index"

describe("Greeter", () => {
  it("greets by name via greetRun", async () => {
    await expect(greetRun("Neptune")).resolves.toEqual({
      message: "Hello, Neptune!",
    })
  })

  it("runs as an Effect program with the live layer", async () => {
    const result = await Effect.runPromise(
      greet("World").pipe(Effect.provide(GreeterLive)),
    )
    expect(result.message).toBe("Hello, World!")
  })

  it("accepts a test implementation of the service", async () => {
    const GreeterTest = Layer.succeed(Greeter, {
      greet: (name) => Effect.succeed({ message: `Hi, ${name}` }),
    })
    const result = await Effect.runPromise(
      greet("Test").pipe(Effect.provide(GreeterTest)),
    )
    expect(result.message).toBe("Hi, Test")
  })
})
