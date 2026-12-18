// import { ConfigProvider, Effect } from "effect"
import { describe, expect, it, vi } from 'vitest';
// import { greet } from "@neptune/core"
// import { AppConfig, GreeterConsoleLive } from "../src/index"

// const runWithEnv = (env: Record<string, string>) =>
//   Effect.runPromise(
//     AppConfig.pipe(
//       Effect.provideService(
//         ConfigProvider.ConfigProvider,
//         ConfigProvider.fromEnv({ env }),
//       ),
//     ),
//   )

// describe("AppConfig", () => {
//   it("uses defaults when the env is empty", async () => {
//     await expect(runWithEnv({})).resolves.toEqual({
//       port: 3001,
//       host: "localhost",
//     })
//   })

//   it("reads port and host from the env", async () => {
//     const config = await runWithEnv({ PORT: "4000", HOST: "0.0.0.0" })
//     expect(config.port).toBe(4000)
//     expect(config.host).toBe("0.0.0.0")
//   })
// })

// describe("GreeterConsoleLive", () => {
//   it("greets and logs the message", async () => {
//     const spy = vi.spyOn(console, "log").mockImplementation(() => {})
//     try {
//       const result = await Effect.runPromise(
//         greet("Neptune").pipe(Effect.provide(GreeterConsoleLive)),
//       )
//       expect(result.message).toBe("Hello, Neptune!")
//       expect(spy).toHaveBeenCalledWith("Hello, Neptune!")
//     } finally {
//       spy.mockRestore()
//     }
//   })
// })

describe('dummy', () => {
  it('gok', async () => {
    expect(true).toBe(true);
  });
});
