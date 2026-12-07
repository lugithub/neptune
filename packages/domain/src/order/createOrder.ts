import { Effect, Schema } from 'effect';
import { NewOrder } from './NewOrder';
import { catchTag, fail } from 'effect/Effect';
import { Order } from './Order';
import { OrderIdGenerator } from './OrderIdGenerator';

const parse = (
  input: unknown,
): Effect.Effect<NewOrder, CreateOrderError, never> =>
  Schema.decodeUnknownEffect(NewOrder)(input).pipe(
    catchTag('SchemaError', () => fail(new CreateOrderError())),
  );

export const createOrder = (
  input: unknown,
): Effect.Effect<Order, CreateOrderError, OrderIdGenerator> =>
  Effect.gen(function* () {
    const newOrder = yield* parse(input);
    const idGen = yield* OrderIdGenerator;
    const id = yield* idGen.generate;

    return {
      ...newOrder,
      id,
      status: 'pending',
    } satisfies Order;
  });

export class CreateOrderError extends Error {
  readonly _tag = 'CreateOrderError';
}
