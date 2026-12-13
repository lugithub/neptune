import { Effect, Schema } from 'effect';
import { NewOrder } from './NewOrder';
import { catchTag, fail } from 'effect/Effect';
import { Order } from './Order';
import { OrderIdGenerator } from './OrderIdGenerator';
import type { SchemaError } from 'effect/Schema';
import { flow } from 'effect/Function';

export const createOrder = (
  input: unknown,
): Effect.Effect<
  Order,
  CreateOrderError | OrderAmountTooLowError,
  OrderIdGenerator
> =>
  Effect.gen(function* () {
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
      items: [],
    } satisfies Order;
  });

export class CreateOrderError extends Error {
  readonly _tag = 'CreateOrderError';

  constructor(options?: ErrorOptions) {
    super('Invalid order input', options);
  }
}

export class OrderAmountTooLowError extends Error {
  readonly _tag = 'OrderAmountTooLowError';
}

const parse = (
  input: unknown,
): Effect.Effect<NewOrder, CreateOrderError, never> =>
  Schema.decodeUnknownEffect(NewOrder)(input).pipe(
    catchTag('SchemaError', flow(toCreateOrderError, fail)),
  );

const toCreateOrderError = (cause: SchemaError) =>
  new CreateOrderError({ cause });
