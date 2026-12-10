import { Effect, Schema } from 'effect';
import { NewOrder } from './NewOrder';
import { catchTag, fail } from 'effect/Effect';
import { Order } from './Order';
import { OrderIdGenerator } from './OrderIdGenerator';
import { consoleJson } from 'effect/Logger';
import { Console } from 'effect/Console';

const parse = (
  input: unknown,
): Effect.Effect<NewOrder, CreateOrderError, never> =>
  Schema.decodeUnknownEffect(NewOrder)(input).pipe(
    catchTag('SchemaError', () =>
      fail(new CreateOrderError(`Order invalid: ${JSON.stringify(input)}`)),
    ),
  );

export const createOrder = (
  input: unknown,
): Effect.Effect<
  Order,
  CreateOrderError | OrderAmountTooLowError,
  OrderIdGenerator
> =>
  Effect.gen(function* () {
    // throw new Error('ggg');
    const newOrder = yield* parse(input);

    if (newOrder.amount < 10)
      yield* fail(
        new OrderAmountTooLowError(
          `Order amount must be at least 10. Received: ${newOrder.amount}`,
        ),
      );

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
export class OrderAmountTooLowError extends Error {
  readonly _tag = 'OrderAmountTooLowError';
}
