import { catchTag, fail, type Effect } from 'effect/Effect';
import { OrderItem } from './OrderItem';
import type { SchemaError } from 'effect/Schema';
import { Schema, flow, pipe } from 'effect';

export class CreateOrderItemError extends Error {
  readonly _tag = 'CreateOrderItemError';

  constructor(options?: ErrorOptions) {
    super('Invalid order item input', options);
  }
}

const parse = (
  input: unknown,
): Effect<OrderItem, CreateOrderItemError, never> =>
  pipe(
    input,
    Schema.decodeUnknownEffect(OrderItem),
    catchTag('SchemaError', flow(toCreateOrderItemError, fail)),
  );

const toCreateOrderItemError = (cause: SchemaError) =>
  new CreateOrderItemError({ cause });

export const createOrderItem = parse;
