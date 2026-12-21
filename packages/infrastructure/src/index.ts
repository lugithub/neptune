import { Config, Effect, Layer } from 'effect';
import { Greeter, type Greeting } from '@neptune/core';

export * from './order/orderIdGeneratorLive';
export * from './order/orderRepoLive';
export * from './order/orderRepoTest';

// export interface AppConfig {
//   readonly port: number
//   readonly host: string
// }

// /** Reads app config from the environment, with local-dev defaults. */
// export const AppConfig: Config.Config<AppConfig> = Config.all({
//   port: Config.Port("PORT").pipe(Config.withDefault(3001)),
//   host: Config.String("HOST").pipe(Config.withDefault("localhost")),
// })

// /** Greeter implementation that logs each greeting to the console. */
// export const GreeterConsoleLive = Layer.succeed(Greeter, {
//   greet: (name) =>
//     Effect.sync(() => {
//       const greeting: Greeting = { message: `Hello, ${name}!` }
//       console.log(greeting.message)
//       return greeting
//     }),
// })
