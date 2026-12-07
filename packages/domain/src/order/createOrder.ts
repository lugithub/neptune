import { Effect, Schema } from 'effect';
import { NewOrder } from './NewOrder';
import { catchTag, fail, map } from 'effect/Effect';
import { Order } from './Order';
import { OrderId } from './OrderId';

const parse = (
  input: unknown,
): Effect.Effect<NewOrder, CreateOrderError, never> =>
  Schema.decodeUnknownEffect(NewOrder)(input).pipe(
    catchTag('SchemaError', () => fail(new CreateOrderError())),
  );

export const createOrder = (
  input: unknown,
): Effect.Effect<Order, CreateOrderError, never> => {
  return parse(input).pipe(
    map(
      a =>
        ({
          ...a,
          id: fixedOrderId,
          status: 'pending',
        }) satisfies Order,
    ),
  );
};

export class CreateOrderError extends Error {
  readonly _tag = 'CreateOrderError';
}

const fixedOrderId = Schema.decodeUnknownSync(OrderId)('order-1');
